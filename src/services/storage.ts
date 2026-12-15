import {
  seedActivities,
  seedBusinessConfiguration,
  seedBusinessProfile,
  seedCategories,
  seedNotifications,
  seedProducts,
  seedRecommendations,
  seedSettings,
  seedUsers,
} from '../data/mockData';
import type {
  Activity,
  AppNotification,
  AppSettings,
  BusinessProfile,
  Category,
  Product,
  Recommendation,
  RecommendationStatus,
  SessionUser,
  UserAccount,
} from '../types';
import { uid } from '../utils/format';

const DEMO_USER_ID = 'usr-001';

const KEYS = {
  users: 'kasana_users',
  session: 'kasana_session',
  business: 'kasana_business',
  categories: 'kasana_categories',
  activities: 'kasana_activities',
  products: 'kasana_products',
  recommendations: 'kasana_recommendations',
  settings: 'kasana_settings',
  notifications: 'kasana_notifications',
  config: 'kasana_business_config',
  sidebar: 'kasana_sidebar_collapsed',
} as const;

const read = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

const write = <T,>(key: string, value: T) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const getSessionId = (): string | null => {
  try {
    const raw = localStorage.getItem(KEYS.session) ?? sessionStorage.getItem(KEYS.session);
    if (!raw) return null;
    return (JSON.parse(raw) as SessionUser).id ?? null;
  } catch {
    return null;
  }
};

const scopedKey = (base: string, userId?: string | null) => `${base}_${userId ?? getSessionId() ?? 'guest'}`;

const readScoped = <T,>(base: string, fallback: T): T => {
  const key = scopedKey(base);
  if (localStorage.getItem(key) !== null) return read(key, fallback);
  if (getSessionId() === DEMO_USER_ID && localStorage.getItem(base) !== null) {
    return read(base, fallback);
  }
  return fallback;
};
const writeScoped = <T,>(base: string, value: T) => write(scopedKey(base), value);

export const initializeStorage = () => {
  if (!localStorage.getItem(KEYS.users)) write(KEYS.users, seedUsers);

  const demoSeeds: { base: string; seed: unknown }[] = [
    { base: KEYS.business, seed: seedBusinessProfile },
    { base: KEYS.categories, seed: seedCategories },
    { base: KEYS.activities, seed: seedActivities },
    { base: KEYS.products, seed: seedProducts },
    { base: KEYS.recommendations, seed: seedRecommendations },
    { base: KEYS.settings, seed: seedSettings },
    { base: KEYS.notifications, seed: seedNotifications },
    { base: KEYS.config, seed: seedBusinessConfiguration },
  ];

  demoSeeds.forEach(({ base, seed }) => {
    const targetKey = scopedKey(base, DEMO_USER_ID);
    if (localStorage.getItem(targetKey) !== null) return;
    const legacyRaw = localStorage.getItem(base);
    if (legacyRaw !== null) {
      try {
        write(targetKey, JSON.parse(legacyRaw));
        return;
      } catch {
        // abaikan data lama yang rusak, gunakan seed
      }
    }
    write(targetKey, seed);
  });
};

/* ---------- Auth ---------- */

export const getSession = (): SessionUser | null => {
  try {
    const raw = localStorage.getItem(KEYS.session) ?? sessionStorage.getItem(KEYS.session);
    if (!raw) return null;
    return JSON.parse(raw) as SessionUser;
  } catch {
    return null;
  }
};

const saveSession = (user: SessionUser, remember: boolean) => {
  const payload = JSON.stringify(user);
  localStorage.removeItem(KEYS.session);
  sessionStorage.removeItem(KEYS.session);
  if (remember) localStorage.setItem(KEYS.session, payload);
  else sessionStorage.setItem(KEYS.session, payload);
};

export const loginWithEmail = (email: string, password: string, remember: boolean) => {
  const users = read<UserAccount[]>(KEYS.users, []);
  const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!found || found.password !== password) {
    return { ok: false as const, error: 'Email atau password tidak sesuai. Coba lagi atau gunakan akun demo.' };
  }
  const sessionUser: SessionUser = { id: found.id, name: found.name, email: found.email, phone: found.phone };
  saveSession(sessionUser, remember);
  return { ok: true as const, user: sessionUser };
};

export const registerAccount = (payload: {
  name: string;
  email: string;
  phone: string;
  password: string;
}) => {
  const users = read<UserAccount[]>(KEYS.users, []);
  const exists = users.some((u) => u.email.toLowerCase() === payload.email.trim().toLowerCase());
  if (exists) {
    return { ok: false as const, error: 'Email sudah terdaftar. Silakan masuk atau gunakan email lain.' };
  }
  const newUser: UserAccount = {
    id: uid('usr'),
    name: payload.name.trim(),
    email: payload.email.trim().toLowerCase(),
    phone: payload.phone.trim(),
    password: payload.password,
  };
  write(KEYS.users, [...users, newUser]);
  const sessionUser: SessionUser = {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    phone: newUser.phone,
  };
  saveSession(sessionUser, true);
  return { ok: true as const, user: sessionUser };
};

export const logoutSession = () => {
  localStorage.removeItem(KEYS.session);
  sessionStorage.removeItem(KEYS.session);
};

export const updateAccount = (updates: { name: string; email: string; phone: string }) => {
  const session = getSession();
  if (!session) return null;
  const users = read<UserAccount[]>(KEYS.users, []);
  const nextUsers = users.map((u) =>
    u.id === session.id ? { ...u, name: updates.name, email: updates.email, phone: updates.phone } : u,
  );
  write(KEYS.users, nextUsers);
  const nextSession: SessionUser = { ...session, ...updates };
  const remember = Boolean(localStorage.getItem(KEYS.session));
  saveSession(nextSession, remember);
  return nextSession;
};

export const resetDemoAccount = () => {
  write(KEYS.users, seedUsers);
};

/* ---------- Business profile ---------- */

const emptyBusinessProfile = (): BusinessProfile => {
  const session = getSession();
  return {
    name: '',
    type: 'Lainnya',
    description: '',
    location: '',
    scale: 'kecil',
    foundedYear: new Date().getFullYear(),
    owner: {
      name: session?.name ?? '',
      email: session?.email ?? '',
      phone: session?.phone ?? '',
    },
    businessCategoryId: undefined,
    businessSubCategory: '',
    businessSpecialization: '',
    customBusinessType: '',
  };
};

export const getBusinessProfile = (): BusinessProfile => readScoped(KEYS.business, emptyBusinessProfile());
export const saveBusinessProfile = (profile: BusinessProfile) => writeScoped(KEYS.business, profile);

/* ---------- Categories ---------- */

export const getCategories = (): Category[] => readScoped<Category[]>(KEYS.categories, []);
export const saveCategories = (categories: Category[]) => writeScoped(KEYS.categories, categories);

export const upsertCategory = (category: Category) => {
  const list = getCategories();
  const exists = list.some((c) => c.id === category.id);
  saveCategories(exists ? list.map((c) => (c.id === category.id ? category : c)) : [...list, category]);
};

export const deleteCategory = (id: string) => {
  saveCategories(getCategories().filter((c) => c.id !== id));
};

export const setCategoryArchived = (id: string, archived: boolean) => {
  saveCategories(getCategories().map((c) => (c.id === id ? { ...c, archived } : c)));
};

/* ---------- Activities ---------- */

export const getActivities = (): Activity[] => readScoped<Activity[]>(KEYS.activities, []);
export const upsertActivity = (activity: Activity) => {
  const list = getActivities();
  const exists = list.some((a) => a.id === activity.id);
  writeScoped(KEYS.activities, exists ? list.map((a) => (a.id === activity.id ? activity : a)) : [activity, ...list]);
};

export const deleteActivity = (id: string) => {
  writeScoped(KEYS.activities, getActivities().filter((a) => a.id !== id));
};

/* ---------- Products ---------- */

export const getProducts = (): Product[] => readScoped<Product[]>(KEYS.products, []);
export const upsertProduct = (product: Product) => {
  const list = getProducts();
  const exists = list.some((p) => p.id === product.id);
  writeScoped(KEYS.products, exists ? list.map((p) => (p.id === product.id ? product : p)) : [product, ...list]);
};

export const deleteProduct = (id: string) => {
  writeScoped(KEYS.products, getProducts().filter((p) => p.id !== id));
};

/* ---------- Recommendations ---------- */

export const getRecommendations = (): Recommendation[] => readScoped<Recommendation[]>(KEYS.recommendations, []);
export const saveRecommendations = (recommendations: Recommendation[]) =>
  writeScoped(KEYS.recommendations, recommendations);
export const setRecommendationStatus = (id: string, status: RecommendationStatus) => {
  const list = getRecommendations().map((r) =>
    r.id === id ? { ...r, status, updatedAt: new Date().toISOString().slice(0, 10) } : r,
  );
  writeScoped(KEYS.recommendations, list);
};

/* ---------- Settings ---------- */

export const getSettings = (): AppSettings => readScoped(KEYS.settings, seedSettings);
export const saveSettings = (settings: AppSettings) => writeScoped(KEYS.settings, settings);

/* ---------- Notifications ---------- */

export const getNotifications = (): AppNotification[] => readScoped<AppNotification[]>(KEYS.notifications, []);
export const saveNotifications = (notifications: AppNotification[]) =>
  writeScoped(KEYS.notifications, notifications);

/* ---------- Sidebar pref ---------- */

export const getSidebarCollapsed = () => read<boolean>(KEYS.sidebar, false);
export const saveSidebarCollapsed = (collapsed: boolean) => write(KEYS.sidebar, collapsed);
