import { useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { LogIn, LogOut, Search, X } from 'lucide-react';
import { AddEditAppModal } from './components/AddEditAppModal';
import { AppDetailView } from './components/AppDetailView';
import { BottomNav } from './components/BottomNav';
import { CategoriesView } from './components/CategoriesView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeView } from './components/HomeView';
import { LibraryView } from './components/LibraryView';
import { SearchResultsView } from './components/SearchResultsView';
import { TopBar } from './components/TopBar';
import { TopChartsView } from './components/TopChartsView';
import { STARTER_APPS } from './data/starterApps';
import { auth, googleProvider } from './lib/firebase';
import {
  createSharedApp,
  deleteSharedApp,
  ensureSharedStoreSeeded,
  generateSafeAppId,
  loadLocalFavoriteIds,
  saveLocalFavoriteIds,
  setCloudFavorite,
  subscribeToSharedApps,
  subscribeToUserFavorites,
  updateSharedApp,
} from './lib/storeSync';
import {
  ADMIN_EMAIL,
  AppCategory,
  NavTab,
  StoreApp,
  StoreAppInput,
} from './types/store';

const THEME_STORAGE_KEY = 'my_play_store_theme_v1';

function StoreContent() {
  const [sharedApps, setSharedApps] = useState<Omit<StoreApp, 'isFavorite'>[]>(
    () => STARTER_APPS.map(({ isFavorite: _, ...rest }) => rest)
  );
  const [cloudEmpty, setCloudEmpty] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    loadLocalFavoriteIds()
  );

  const [activeTab, setActiveTab] = useState<NavTab>('for-you');
  const [selectedCategory, setSelectedCategory] = useState<AppCategory | null>(
    null
  );
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<StoreApp | null>(null);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [isDark]);

  // Auto-hide toast feedback
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Real-time subscription to shared /storeApps visible to everyone
  useEffect(() => {
    const unsubscribe = subscribeToSharedApps(
      (cloudItems, isEmpty) => {
        setCloudEmpty(isEmpty);
        if (cloudItems.length > 0) {
          setSharedApps(cloudItems);
        } else {
          setSharedApps(
            STARTER_APPS.map(({ isFavorite: _, ...rest }) => rest)
          );
        }
      },
      (err) => {
        console.error(err);
      }
    );
    return unsubscribe;
  }, []);

  // Firebase Auth Readiness Gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Seed shared store once on first signed-in session if empty, and sync user's favorites
  const uid = user?.uid;
  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Contributor';
  useEffect(() => {
    if (!authReady || !uid) return;

    if (cloudEmpty) {
      ensureSharedStoreSeeded(uid, displayName).catch((err) => {
        console.error(err);
      });
    }

    const unsubFavs = subscribeToUserFavorites(
      uid,
      (cloudFavIds) => {
        if (cloudFavIds.length > 0) {
          setFavoriteIds(cloudFavIds);
          saveLocalFavoriteIds(cloudFavIds);
        }
      },
      (err) => {
        console.error(err);
      }
    );

    return unsubFavs;
  }, [authReady, uid, displayName, cloudEmpty]);

  // Combine shared catalog with current user's favorite pins
  const apps: StoreApp[] = useMemo(() => {
    const favSet = new Set(favoriteIds);
    return sharedApps.map((item) => ({
      ...item,
      isFavorite: favSet.has(item.id),
    }));
  }, [sharedApps, favoriteIds]);

  const selectedApp =
    selectedAppId ? apps.find((a) => a.id === selectedAppId) || null : null;

  const canManageApp = (app: StoreApp): boolean => {
    if (!user) return false;
    if (user.email === ADMIN_EMAIL) return true;
    return Boolean(app.ownerId && app.ownerId === user.uid);
  };

  const handleSignIn = async (): Promise<User | null> => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      setToast('Signed in! Apps you add are shared with everyone.');
      return cred.user;
    } catch (err) {
      console.error(err);
      setToast('Sign-in was canceled or blocked.');
      return null;
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setToast('Signed out.');
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    setSelectedAppId(null);
    if (tab !== 'categories') {
      setSelectedCategory(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectApp = (app: StoreApp) => {
    setSelectedAppId(app.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAdd = () => {
    setEditingApp(null);
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (app: StoreApp) => {
    setEditingApp(app);
    setIsAddModalOpen(true);
  };

  const handleSaveApp = async (input: StoreAppInput, editingId?: string) => {
    let activeUser = auth.currentUser;
    if (!activeUser) {
      activeUser = await handleSignIn();
      if (!activeUser) {
        throw new Error('Please sign in with Google to save to the shared store.');
      }
    }

    const activeUid = activeUser.uid;
    const activeName =
      activeUser.displayName ||
      activeUser.email?.split('@')[0] ||
      'Contributor';

    await ensureSharedStoreSeeded(activeUid, activeName);

    if (editingId) {
      await updateSharedApp(editingId, input);
      if (input.isFavorite !== favoriteIds.includes(editingId)) {
        const nextFavs = input.isFavorite
          ? Array.from(new Set([...favoriteIds, editingId]))
          : favoriteIds.filter((id) => id !== editingId);
        setFavoriteIds(nextFavs);
        saveLocalFavoriteIds(nextFavs);
        await setCloudFavorite(activeUid, editingId, input.isFavorite);
      }
      setToast(`Updated ${input.name} for everyone`);
      return;
    }

    const newId = generateSafeAppId();
    await createSharedApp(activeUid, activeName, newId, input);
    if (input.isFavorite) {
      const nextFavs = Array.from(new Set([...favoriteIds, newId]));
      setFavoriteIds(nextFavs);
      saveLocalFavoriteIds(nextFavs);
      await setCloudFavorite(activeUid, newId, true);
    }
    setToast(`Published ${input.name} — everyone can see it now!`);
  };

  const handleToggleFavorite = async (app: StoreApp) => {
    const nextFav = !app.isFavorite;
    const nextFavs = nextFav
      ? Array.from(new Set([...favoriteIds, app.id]))
      : favoriteIds.filter((id) => id !== app.id);

    setFavoriteIds(nextFavs);
    saveLocalFavoriteIds(nextFavs);

    if (uid) {
      await setCloudFavorite(uid, app.id, nextFav);
    }

    setToast(
      nextFav
        ? `${app.name} pinned to My Favorites`
        : `${app.name} removed from My Favorites`
    );
  };

  const handleDeleteApp = async (app: StoreApp) => {
    if (!auth.currentUser) {
      setToast('Please sign in to remove this item.');
      return;
    }
    await deleteSharedApp(app.id);
    setSelectedAppId(null);
    setToast(`Removed ${app.name} from the shared store`);
  };

  const handleJumpToCategory = (category: AppCategory) => {
    setSelectedAppId(null);
    setSearchQuery('');
    setSelectedCategory(category);
    setActiveTab('categories');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#131314] text-slate-900 dark:text-slate-100 transition-colors pb-24 md:pb-12">
      <TopBar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          if (val && selectedAppId) {
            setSelectedAppId(null);
          }
        }}
        onOpenAdd={handleOpenAdd}
        isDark={isDark}
        onToggleDark={() => setIsDark((prev) => !prev)}
        user={user}
        authReady={authReady}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      {/* Mobile Non-Sticky Search + Tab Strip (keeps fixed sticky chrome <= 15% of mobile viewport) */}
      <div className="md:hidden px-4 pt-3 space-y-2.5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (e.target.value && selectedAppId) {
                  setSelectedAppId(null);
                }
              }}
              placeholder="Search apps and websites"
              aria-label="Search apps and websites"
              className="w-full h-10 pl-10 pr-8 rounded-full bg-slate-100 dark:bg-[#1E1F20] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#01875F]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-full text-slate-500"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {authReady && (
            <button
              type="button"
              onClick={user ? handleSignOut : handleSignIn}
              aria-label={user ? 'Sign out' : 'Sign in'}
              className="min-h-[40px] min-w-[40px] px-2.5 flex items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 shrink-0"
            >
              {user ? (
                <LogOut className="w-4 h-4" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none border-b border-slate-200/80 dark:border-slate-800 pb-1">
          {(
            [
              { id: 'for-you', label: 'For You' },
              { id: 'top-charts', label: 'Top Charts' },
              { id: 'categories', label: 'Categories' },
              { id: 'library', label: 'My Library' },
            ] as { id: NavTab; label: string }[]
          ).map((t) => {
            const active = activeTab === t.id && !searchQuery && !selectedApp;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  handleSelectTab(t.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#01875F]/12 text-[#01875F] dark:text-[#6DD58C]'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Storefront Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {selectedApp ? (
          <AppDetailView
            app={selectedApp}
            allApps={apps}
            canManage={canManageApp(selectedApp)}
            isSignedIn={Boolean(user)}
            onRequestSignIn={handleSignIn}
            onBack={() => setSelectedAppId(null)}
            onSelectApp={handleSelectApp}
            onEdit={handleOpenEdit}
            onDelete={handleDeleteApp}
            onToggleFavorite={handleToggleFavorite}
          />
        ) : searchQuery.trim() ? (
          <SearchResultsView
            query={searchQuery}
            apps={apps}
            onClearSearch={() => setSearchQuery('')}
            onSelectApp={handleSelectApp}
            onToggleFavorite={handleToggleFavorite}
          />
        ) : activeTab === 'for-you' ? (
          <HomeView
            apps={apps}
            onSelectApp={handleSelectApp}
            onToggleFavorite={handleToggleFavorite}
            onOpenAdd={handleOpenAdd}
            onJumpToCategory={handleJumpToCategory}
          />
        ) : activeTab === 'top-charts' ? (
          <TopChartsView
            apps={apps}
            onSelectApp={handleSelectApp}
            onToggleFavorite={handleToggleFavorite}
          />
        ) : activeTab === 'categories' ? (
          <CategoriesView
            apps={apps}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onSelectApp={handleSelectApp}
            onToggleFavorite={handleToggleFavorite}
          />
        ) : (
          <LibraryView
            apps={apps}
            onSelectApp={handleSelectApp}
            onToggleFavorite={handleToggleFavorite}
            onOpenAdd={handleOpenAdd}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setSearchQuery('');
          handleSelectTab(tab);
        }}
        onOpenAdd={handleOpenAdd}
      />

      <AddEditAppModal
        isOpen={isAddModalOpen}
        editingApp={editingApp}
        isSignedIn={Boolean(user)}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingApp(null);
        }}
        onSave={handleSaveApp}
      />

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs sm:text-sm font-medium shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreContent />
    </ErrorBoundary>
  );
}
