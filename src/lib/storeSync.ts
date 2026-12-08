import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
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

const LOCAL_APPS_KEY = 'my_play_store_apps_v1';
const LOCAL_SEEDED_KEY = 'my_play_store_seeded_v1';
const CLOUD_SEEDED_PREFIX = 'my_play_store_cloud_seeded_';

export function sanitizeAppInput(input: StoreAppInput): StoreAppInput {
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
    isFavorite: Boolean(input.isFavorite),
  };
}

export function generateSafeAppId(): string {
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `app_${Date.now()}_${randomPart}`;
}

export function loadLocalApps(): StoreApp[] {
  try {
    const seeded = localStorage.getItem(LOCAL_SEEDED_KEY);
    const raw = localStorage.getItem(LOCAL_APPS_KEY);
    if (!seeded || !raw) {
      localStorage.setItem(LOCAL_APPS_KEY, JSON.stringify(STARTER_APPS));
      localStorage.setItem(LOCAL_SEEDED_KEY, 'true');
      return STARTER_APPS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return STARTER_APPS;
    }
    return parsed;
  } catch {
    return STARTER_APPS;
  }
}

export function saveLocalApps(apps: StoreApp[]): void {
  try {
    localStorage.setItem(LOCAL_APPS_KEY, JSON.stringify(apps));
    localStorage.setItem(LOCAL_SEEDED_KEY, 'true');
  } catch {
    // Ignore storage quota errors gracefully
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

export function subscribeToCloudApps(
  uid: string,
  onApps: (apps: StoreApp[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = `users/${uid}/apps`;
  const q = query(
    collection(db, 'users', uid, 'apps'),
    orderBy('updatedAt', 'desc'),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: StoreApp[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          ownerId: String(d.ownerId ?? uid),
          name: String(d.name ?? ''),
          type: d.type === 'App' ? 'App' : 'Website',
          url: String(d.url ?? 'https://example.com'),
          category: d.category,
          description: String(d.description ?? ''),
          rating: Number(d.rating ?? 5),
          iconMode: d.iconMode || 'emoji',
          iconEmoji: String(d.iconEmoji ?? '🌐'),
          iconColor: String(d.iconColor ?? '#01875F'),
          iconImage: String(d.iconImage ?? ''),
          isFavorite: Boolean(d.isFavorite),
          createdAt: toMillis(d.createdAt),
          updatedAt: toMillis(d.updatedAt),
        };
      });
      saveLocalApps(items);
      onApps(items);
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

export async function ensureCloudSeeded(
  uid: string,
  localApps: StoreApp[]
): Promise<void> {
  const sentinelKey = `${CLOUD_SEEDED_PREFIX}${uid}`;
  const path = `users/${uid}/apps`;
  try {
    const existingSnap = await getDocs(
      query(collection(db, 'users', uid, 'apps'), limit(1))
    );
    if (!existingSnap.empty) {
      localStorage.setItem(sentinelKey, 'true');
      return;
    }

    if (localStorage.getItem(sentinelKey) === 'true') {
      return;
    }

    const appsToSeed = (localApps.length > 0 ? localApps : STARTER_APPS).slice(
      0,
      25
    );
    const batch = writeBatch(db);
    for (const item of appsToSeed) {
      const safeId = /^[a-zA-Z0-9_-]+$/.test(item.id)
        ? item.id
        : generateSafeAppId();
      const sanitized = sanitizeAppInput(item);
      const ref = doc(db, 'users', uid, 'apps', safeId);
      batch.set(ref, {
        ownerId: uid,
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    localStorage.setItem(sentinelKey, 'true');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createCloudApp(
  uid: string,
  appId: string,
  input: StoreAppInput
): Promise<void> {
  const path = `users/${uid}/apps/${appId}`;
  const sanitized = sanitizeAppInput(input);
  try {
    await setDoc(doc(db, 'users', uid, 'apps', appId), {
      ownerId: uid,
      ...sanitized,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudApp(
  uid: string,
  appId: string,
  input: StoreAppInput
): Promise<void> {
  const path = `users/${uid}/apps/${appId}`;
  const sanitized = sanitizeAppInput(input);
  try {
    await updateDoc(doc(db, 'users', uid, 'apps', appId), {
      ...sanitized,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleCloudFavorite(
  uid: string,
  appId: string,
  isFavorite: boolean
): Promise<void> {
  const path = `users/${uid}/apps/${appId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'apps', appId), {
      isFavorite,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudApp(
  uid: string,
  appId: string
): Promise<void> {
  const path = `users/${uid}/apps/${appId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'apps', appId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
