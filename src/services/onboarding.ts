import {
  businessCategoryToType,
  buildTemplateRecommendations,
  getBusinessCategory,
  getBusinessTemplate,
  getRecommendedConfiguration,
  getSpecializationLabel,
  businessTypeToCategoryId,
  type TemplateCategory,
} from '../data/businessMaster';
import type {
  BusinessConfiguration,
  BusinessProfile,
  Category,
  OnboardingDraft,
  Recommendation,
  SessionUser,
} from '../types';
import { todayISO, uid } from '../utils/format';
import {
  clearOnboardingDraft,
  getBusinessConfiguration,
  saveBusinessConfiguration,
} from './businessConfig';
import {
  getCategories,
  getNotifications,
  getRecommendations,
  saveCategories,
  saveBusinessProfile,
  saveNotifications,
  saveRecommendations,
} from './storage';

const buildCategoryFromTemplate = (templateCategory: TemplateCategory, scope: 'activity' | 'product'): Category => ({
  id: uid('cat'),
  name: templateCategory.name,
  scope,
  description: templateCategory.description,
  archived: false,
  createdAt: todayISO(),
  isCustom: false,
  templateKey: `${scope}:${templateCategory.name.toLowerCase()}`,
  attributes: templateCategory.attributes.map((attribute) => ({
    id: uid('attr'),
    name: attribute.name,
    type: attribute.type,
    options: attribute.options ?? [],
    required: Boolean(attribute.required),
    isCustom: false,
  })),
});

export const buildEditDraft = (
  user: SessionUser,
  configuration: BusinessConfiguration,
  profile: BusinessProfile,
): OnboardingDraft => {
  const categoryId = configuration.businessCategory || profile.businessCategoryId || businessTypeToCategoryId(profile.type);
  const category = getBusinessCategory(categoryId);
  const subCategory =
    configuration.businessSubCategory ||
    profile.businessSubCategory ||
    category?.subCategories[0]?.id ||
    '';

  return {
    businessName: profile.name || '',
    description: profile.description || '',
    location: profile.location || '',
    foundedYear: profile.foundedYear || new Date().getFullYear(),
    ownerName: profile.owner.name || user.name,
    ownerEmail: profile.owner.email || user.email,
    ownerPhone: profile.owner.phone || user.phone,
    scale: configuration.scale || profile.scale || 'kecil',
    businessCategory: categoryId,
    businessSubCategory: subCategory,
    customBusinessType: configuration.customBusinessType || profile.customBusinessType || '',
    selectedTemplateCategories: null,
    stockManagement: configuration.stockManagement,
    enabledFeatures: { ...configuration.enabledFeatures },
    configurationReady: true,
  };
};

export const finalizeOnboarding = ({
  draft,
  user,
  editMode,
}: {
  draft: OnboardingDraft;
  user: SessionUser;
  editMode: boolean;
}) => {
  const categoryId = draft.businessCategory || 'lainnya';
  const subCategoryId = draft.businessSubCategory || getBusinessCategory(categoryId)?.subCategories[0]?.id || '';
  const template = getBusinessTemplate(categoryId, subCategoryId);
  const scale = draft.scale || 'kecil';
  const recommended = getRecommendedConfiguration(template, scale);

  const selectedProductCategories =
    draft.selectedTemplateCategories ?? recommended.productCategories.map((category) => category.name);

  const existing = getCategories();
  const existingKeys = new Set(existing.map((category) => `${category.scope}:${category.name.trim().toLowerCase()}`));
  const additions: Category[] = [];

  template.productCategories
    .filter((category) => selectedProductCategories.includes(category.name))
    .forEach((category) => {
      const key = `product:${category.name.trim().toLowerCase()}`;
      if (!existingKeys.has(key)) {
        existingKeys.add(key);
        additions.push(buildCategoryFromTemplate(category, 'product'));
      }
    });

  template.activityCategories.forEach((category) => {
    const key = `activity:${category.name.trim().toLowerCase()}`;
    if (!existingKeys.has(key)) {
      existingKeys.add(key);
      additions.push(buildCategoryFromTemplate(category, 'activity'));
    }
  });

  if (additions.length > 0) saveCategories([...existing, ...additions]);

  const stockManagement = draft.stockManagement ?? recommended.stockManagement;
  const enabledFeatures = {
    ...recommended.enabledFeatures,
    ...(draft.enabledFeatures ?? {}),
    stockManagement,
  };

  const customBusinessType = draft.customBusinessType.trim();
  const specialization = getSpecializationLabel(categoryId, subCategoryId, customBusinessType);
  const profile: BusinessProfile = {
    name: draft.businessName.trim(),
    type: businessCategoryToType(categoryId),
    description: draft.description.trim(),
    location: draft.location.trim(),
    scale,
    foundedYear: Number(draft.foundedYear) || new Date().getFullYear(),
    owner: {
      name: draft.ownerName.trim(),
      email: draft.ownerEmail.trim(),
      phone: draft.ownerPhone.trim(),
    },
    businessCategoryId: categoryId,
    businessSubCategory: subCategoryId,
    businessSpecialization: specialization,
    customBusinessType,
  };
  saveBusinessProfile(profile);

  const previous = getBusinessConfiguration(user.id);
  const configuration: BusinessConfiguration = saveBusinessConfiguration({
    ...previous,
    userId: user.id,
    onboardingCompleted: true,
    scale,
    businessCategory: categoryId,
    businessSubCategory: subCategoryId,
    customBusinessType,
    stockManagement,
    enabledFeatures,
    createdAt: previous.createdAt || todayISO(),
  });

  if (getRecommendations().length === 0) {
    const recommendations: Recommendation[] = buildTemplateRecommendations(template).map((item) => ({
      ...item,
      id: uid('rec'),
      status: 'baru',
      updatedAt: todayISO(),
    }));
    saveRecommendations(recommendations);
  }

  if (!editMode && getNotifications().length === 0) {
    saveNotifications([
      {
        id: uid('ntf'),
        title: 'Konfigurasi usaha selesai',
        message: `Template ${template.productPluralLabel} dan kategori aktivitas siap Anda gunakan.`,
        time: 'Baru saja',
        read: false,
        tone: 'success',
      },
      {
        id: uid('ntf'),
        title: 'Rekomendasi awal tersedia',
        message: 'Rekomendasi tindakan awal sudah disiapkan berdasarkan jenis usaha Anda.',
        time: 'Baru saja',
        read: false,
        tone: 'info',
      },
    ]);
  }

  clearOnboardingDraft(user.id, editMode ? 'edit' : 'new');
  return { profile, configuration, addedCategories: additions.length };
};
