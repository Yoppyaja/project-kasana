import { seedBusinessConfiguration } from '../data/mockData';
import type {
  BusinessConfiguration,
  OnboardingDraft,
  SessionUser,
} from '../types';
import { todayISO } from '../utils/format';

const CONFIG_BASE = 'kasana_business_config';
const DRAFT_BASE = 'kasana_onboarding_draft';

const configKey = (userId: string) => `${CONFIG_BASE}_${userId}`;
const draftKey = (userId: string, mode: 'new' | 'edit') => `${DRAFT_BASE}_${mode}_${userId}`;

const read = <T,>(key: string): T | null => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
};

const write = <T,>(key: string, value: T) => {
  localStorage.setItem(key, JSON.stringify(value));
};

export const getCurrentUserId = (): string | null => {
  try {
    const raw = localStorage.getItem('kasana_session') ?? sessionStorage.getItem('kasana_session');
    if (!raw) return null;
    return (JSON.parse(raw) as SessionUser).id ?? null;
  } catch {
    return null;
  }
};

export const createDefaultConfiguration = (userId: string): BusinessConfiguration => ({
  userId,
  onboardingCompleted: false,
  scale: '',
  businessCategory: '',
  businessSubCategory: '',
  customBusinessType: '',
  stockManagement: false,
  enabledFeatures: {
    stockManagement: false,
    advancedAnalysis: true,
    businessInsights: true,
  },
  createdAt: todayISO(),
  updatedAt: todayISO(),
});

export const getBusinessConfiguration = (userId?: string | null): BusinessConfiguration => {
  const id = userId ?? getCurrentUserId();
  if (!id) return createDefaultConfiguration('guest');
  const stored =
    read<BusinessConfiguration>(configKey(id)) ??
    (id === 'usr-001' ? (seedBusinessConfiguration as BusinessConfiguration) : null);
  if (stored) {
    return {
      ...createDefaultConfiguration(id),
      ...stored,
      enabledFeatures: {
        ...createDefaultConfiguration(id).enabledFeatures,
        ...(stored.enabledFeatures ?? {}),
      },
    };
  }
  return createDefaultConfiguration(id);
};

export const saveBusinessConfiguration = (configuration: BusinessConfiguration) => {
  const next: BusinessConfiguration = {
    ...configuration,
    enabledFeatures: {
      ...configuration.enabledFeatures,
      stockManagement: configuration.stockManagement,
    },
    updatedAt: todayISO(),
  };
  write(configKey(next.userId), next);
  return next;
};

export const isOnboardingCompleted = (userId?: string | null): boolean =>
  getBusinessConfiguration(userId).onboardingCompleted;

export const createDefaultDraft = (
  user: Pick<SessionUser, 'name' | 'email' | 'phone'>,
): OnboardingDraft => ({
  businessName: '',
  description: '',
  location: '',
  foundedYear: new Date().getFullYear(),
  ownerName: user.name,
  ownerEmail: user.email,
  ownerPhone: user.phone,
  scale: '',
  businessCategory: '',
  businessSubCategory: '',
  customBusinessType: '',
  selectedTemplateCategories: null,
  stockManagement: null,
  enabledFeatures: null,
  configurationReady: false,
});

export const getOnboardingDraft = (userId: string, mode: 'new' | 'edit'): OnboardingDraft | null =>
  read<OnboardingDraft>(draftKey(userId, mode));

export const saveOnboardingDraft = (userId: string, mode: 'new' | 'edit', draft: OnboardingDraft) => {
  write(draftKey(userId, mode), draft);
};

export const clearOnboardingDraft = (userId: string, mode: 'new' | 'edit') => {
  localStorage.removeItem(draftKey(userId, mode));
};
