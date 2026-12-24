import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { MENU_ITEMS, SHOP_CONTACT } from '../data/storeData';
import type { MenuItem, ShopSettings } from '../types';
import {
  deleteCloudMenuItem,
  fetchCloudMenuItems,
  fetchCloudShopSettings,
  saveCloudMenuItem,
  saveCloudShopSettings,
  seedCloudMenuItems,
  subscribeToStoreChanges,
  toShopSettings,
} from '../services/supabaseStore';

export const DEFAULT_SHOP_SETTINGS: ShopSettings = toShopSettings({
  phoneDisplay: SHOP_CONTACT.phoneDisplay,
  email: SHOP_CONTACT.email,
  location: SHOP_CONTACT.location,
  hoursSummary: SHOP_CONTACT.hoursSummary,
  announcement: '',
});

interface StoreContextValue {
  menuItems: MenuItem[];
  shopSettings: ShopSettings;
  cloudNeedsSql: boolean;
  cloudSyncing: boolean;
  cloudConnected: boolean;
  refreshStore: () => Promise<void>;
  upsertMenuItem: (item: MenuItem) => Promise<boolean>;
  removeMenuItem: (id: string) => Promise<boolean>;
  seedDefaultMenu: () => Promise<boolean>;
  updateShopSettings: (next: Omit<ShopSettings, 'phoneHref' | 'emailHref'>) => Promise<boolean>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() =>
    loadLocal<MenuItem[]>('hbfoods_menu_live', MENU_ITEMS)
  );
  const [shopSettings, setShopSettings] = useState<ShopSettings>(() =>
    loadLocal<ShopSettings>('hbfoods_shop_settings', DEFAULT_SHOP_SETTINGS)
  );
  const [cloudNeedsSql, setCloudNeedsSql] = useState(false);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [cloudConnected, setCloudConnected] = useState(false);

  const refreshStore = useCallback(async () => {
    setCloudSyncing(true);
    try {
      const [menuRes, settingsRes] = await Promise.all([
        fetchCloudMenuItems(),
        fetchCloudShopSettings(),
      ]);

      const needsSql = menuRes.needsSqlSetup || settingsRes.needsSqlSetup;
      setCloudNeedsSql(needsSql);
      setCloudConnected(menuRes.ok || settingsRes.ok);

      if (menuRes.ok && menuRes.data.length > 0) {
        setMenuItems(menuRes.data);
        localStorage.setItem('hbfoods_menu_live', JSON.stringify(menuRes.data));
      }
      if (settingsRes.ok && settingsRes.data) {
        setShopSettings(settingsRes.data);
        localStorage.setItem('hbfoods_shop_settings', JSON.stringify(settingsRes.data));
      }
    } finally {
      setCloudSyncing(false);
    }
  }, []);

  useEffect(() => {
    void refreshStore();
    const unsubscribe = subscribeToStoreChanges(() => {
      void refreshStore();
    });
    return unsubscribe;
  }, [refreshStore]);

  const upsertMenuItem = useCallback(async (item: MenuItem): Promise<boolean> => {
    setMenuItems((prev) => {
      const exists = prev.some((m) => m.id === item.id);
      const next = exists ? prev.map((m) => (m.id === item.id ? item : m)) : [item, ...prev];
      localStorage.setItem('hbfoods_menu_live', JSON.stringify(next));
      return next;
    });
    const saved = await saveCloudMenuItem(item);
    return saved;
  }, []);

  const removeMenuItem = useCallback(async (id: string): Promise<boolean> => {
    setMenuItems((prev) => {
      const next = prev.filter((m) => m.id !== id);
      localStorage.setItem('hbfoods_menu_live', JSON.stringify(next));
      return next;
    });
    const removed = await deleteCloudMenuItem(id);
    return removed;
  }, []);

  const seedDefaultMenu = useCallback(async (): Promise<boolean> => {
    const ok = await seedCloudMenuItems(MENU_ITEMS);
    if (ok) {
      await refreshStore();
    }
    return ok;
  }, [refreshStore]);

  const updateShopSettings = useCallback(
    async (nextRaw: Omit<ShopSettings, 'phoneHref' | 'emailHref'>): Promise<boolean> => {
      const next = toShopSettings(nextRaw);
      setShopSettings(next);
      localStorage.setItem('hbfoods_shop_settings', JSON.stringify(next));
      const saved = await saveCloudShopSettings(next);
      return saved;
    },
    []
  );

  return (
    <StoreContext.Provider
      value={{
        menuItems,
        shopSettings,
        cloudNeedsSql,
        cloudSyncing,
        cloudConnected,
        refreshStore,
        upsertMenuItem,
        removeMenuItem,
        seedDefaultMenu,
        updateShopSettings,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    return {
      menuItems: MENU_ITEMS,
      shopSettings: DEFAULT_SHOP_SETTINGS,
      cloudNeedsSql: false,
      cloudSyncing: false,
      cloudConnected: false,
      refreshStore: async () => {},
      upsertMenuItem: async () => false,
      removeMenuItem: async () => false,
      seedDefaultMenu: async () => false,
      updateShopSettings: async () => false,
    };
  }
  return ctx;
}
