import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { STARTER_APPS } from '../data/starterApps';
import {
  normalizeUrl,
  StoreApp,
  StoreAppInput,
  VALIDATION_LIMITS,
} from '../types/store';
import { db, handleFirestoreError, OperationType } from './firebase';

const LOCAL_FAVORITES_KEY = 'my_play_store_favorites_v1';
const LOCAL_FAV_INIT_KEY = 'my_play_store_fav_init_v1';
const SHARED_SEEDED_KEY = 'my_play_store_shared_seeded_v1';

export function sanitizeAppInput(input: StoreAppInput): Omit<StoreAppInput, 'isFavorite'> {
  const name = input.name.trim().slice(0, VALIDATION_LIMITS.NAME_MAX);
  const normalizedUrl = normalizeUrl(input.url).slice(0, VALIDATION_LIMITS.URL_MAX);
  const description = input.description
    .trim()
    .slice(0, VALIDATION_LIMITS.DESCRIPTION_MAX);
  const rating = Math.min(
    VALIDATION_LIMITS.RATING_MAX,
    Math.max(VALIDATION_LIMITS.RATING_MIN, Number(input.rating) || 5)
  );
  const iconEmoji = (input.iconEmoji || '🌐').slice(0, VALIDATION_LIMITS.EMOJI_MAX);
  const iconColor = VALIDATION_LIMITS.COLOR_PATTERN.test(input.iconColor)
    ? input.iconColor
    : '#01875F';
  const iconImage =
    input.iconMode === 'image' &&
    input.iconImage.length <= VALIDATION_LIMITS.IMAGE_MAX
      ? input.iconImage
      : '';

  return {
    name,
    type: input.type === 'App' ? 'App' : 'Website',
    url: normalizedUrl,
    category: input.category,
    description,
    rating,
    iconMode: input.iconMode,
    iconEmoji,
    iconColor,
    iconImage,
  };
}

export function generateSafeAppId(): string {
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `app_${Date.now()}_${randomPart}`;
}

export function loadLocalFavoriteIds(): string[] {
  try {
    const initialized = localStorage.getItem(LOCAL_FAV_INIT_KEY);
    const raw = localStorage.getItem(LOCAL_FAVORITES_KEY);
    if (!initialized || !raw) {
      const defaults = STARTER_APPS.filter((a) => a.isFavorite).map((a) => a.id);
      localStorage.setItem(LOCAL_FAVORITES_KEY, JSON.stringify(defaults));
      localStorage.setItem(LOCAL_FAV_INIT_KEY, 'true');
      return defaults;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return STARTER_APPS.filter((a) => a.isFavorite).map((a) => a.id);
  }
}

export function saveLocalFavoriteIds(ids: string[]): void {
  try {
    localStorage.setItem(LOCAL_FAVORITES_KEY, JSON.stringify(ids));
    localStorage.setItem(LOCAL_FAV_INIT_KEY, 'true');
  } catch {
    // Ignore storage quota errors
  }
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) {
    return val.toMillis();
  }
  if (typeof val === 'number') {
    return val;
  }
  return Date.now();
}

/**
 * Subscribes to the shared /storeApps collection so EVERY visitor sees the same apps & websites in real time.
 */
export function subscribeToSharedApps(
  onApps: (apps: Omit<StoreApp, 'isFavorite'>[], isEmptyInCloud: boolean) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'storeApps';
  const q = query(
    collection(db, 'storeApps'),
    where('isPublic', '==', true),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: Omit<StoreApp, 'isFavorite'>[] = snapshot.docs
        .map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            ownerId: String(d.ownerId ?? ''),
            ownerName: String(d.ownerName ?? 'Community'),
            isPublic: true,
            name: String(d.name ?? ''),
            type: (d.type === 'App' ? 'App' : 'Website') as 'App' | 'Website',
            url: String(d.url ?? 'https://example.com'),
            category: d.category,
            description: String(d.description ?? ''),
            rating: Number(d.rating ?? 5),
            iconMode: d.iconMode || 'emoji',
            iconEmoji: String(d.iconEmoji ?? '🌐'),
            iconColor: String(d.iconColor ?? '#01875F'),
            iconImage: String(d.iconImage ?? ''),
            createdAt: toMillis(d.createdAt),
            updatedAt: toMillis(d.updatedAt),
          };
        })
        .sort((a, b) => b.createdAt - a.createdAt);

      onApps(items, snapshot.empty);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

/**
 * Seeds the 6 starter apps into the shared /storeApps collection once if it is currently empty.
 */
export async function ensureSharedStoreSeeded(
  uid: string,
  displayName: string
): Promise<void> {
  if (localStorage.getItem(SHARED_SEEDED_KEY) === 'true') {
    return;
  }
  const path = 'storeApps';
  try {
    const existingSnap = await getDocs(
      query(collection(db, 'storeApps'), where('isPublic', '==', true), limit(1))
    );
    if (!existingSnap.empty) {
      localStorage.setItem(SHARED_SEEDED_KEY, 'true');
      return;
    }

    const batch = writeBatch(db);
    const safeOwnerName = (displayName || 'Store Owner').trim().slice(0, 80) || 'Store Owner';
    for (const item of STARTER_APPS) {
      const sanitized = sanitizeAppInput(item);
      const ref = doc(db, 'storeApps', item.id);
      batch.set(ref, {
        ownerId: uid,
        ownerName: safeOwnerName,
        isPublic: true,
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    localStorage.setItem(SHARED_SEEDED_KEY, 'true');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createSharedApp(
  uid: string,
  ownerName: string,
  appId: string,
  input: StoreAppInput
): Promise<void> {
  const path = `storeApps/${appId}`;
  const sanitized = sanitizeAppInput(input);
  const safeOwnerName = (ownerName || 'Contributor').trim().slice(0, 80) || 'Contributor';
  try {
    await setDoc(doc(db, 'storeApps', appId), {
      ownerId: uid,
      ownerName: safeOwnerName,
      isPublic: true,
      ...sanitized,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateSharedApp(
  appId: string,
  input: StoreAppInput
): Promise<void> {
  const path = `storeApps/${appId}`;
  const sanitized = sanitizeAppInput(input);
  try {
    await updateDoc(doc(db, 'storeApps', appId), {
      ...sanitized,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSharedApp(appId: string): Promise<void> {
  const path = `storeApps/${appId}`;
  try {
    await deleteDoc(doc(db, 'storeApps', appId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Syncs per-user favorites in /users/{uid}/favorites/{appId}
 */
export function subscribeToUserFavorites(
  uid: string,
  onFavorites: (ids: string[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = `users/${uid}/favorites`;
  const q = query(
    collection(db, 'users', uid, 'favorites'),
    where('ownerId', '==', uid),
    limit(100)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const ids = snapshot.docs.map((d) => d.id);
      onFavorites(ids);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function setCloudFavorite(
  uid: string,
  appId: string,
  isFavorite: boolean
): Promise<void> {
  const path = `users/${uid}/favorites/${appId}`;
  try {
    const ref = doc(db, 'users', uid, 'favorites', appId);
    if (isFavorite) {
      await setDoc(ref, {
        ownerId: uid,
        appId,
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(ref);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
