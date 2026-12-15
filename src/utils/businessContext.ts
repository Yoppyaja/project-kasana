import {
  buildTemplateInsights,
  businessTypeToCategoryId,
  getBusinessCategory,
  getBusinessTemplate,
  getBusinessTypeLabel,
  getScaleMeta,
  getSpecializationLabel,
  type BusinessTemplate,
} from '../data/businessMaster';
import { getBusinessConfiguration } from '../services/businessConfig';
import { getBusinessProfile } from '../services/storage';
import type { BusinessConfiguration, BusinessProfile, DashboardInsights } from '../types';

export interface BusinessDisplayContext {
  profile: BusinessProfile;
  configuration: BusinessConfiguration;
  template: BusinessTemplate;
  categoryLabel: string;
  typeLabel: string;
  specialization: string;
  scaleLabel: string;
  insights: DashboardInsights;
}

export const getBusinessDisplayContext = (): BusinessDisplayContext => {
  const configuration = getBusinessConfiguration();
  const profile = getBusinessProfile();

  const categoryId =
    configuration.businessCategory || profile.businessCategoryId || businessTypeToCategoryId(profile.type);
  const subCategoryId = configuration.businessSubCategory || profile.businessSubCategory || '';
  const customBusinessType = configuration.customBusinessType || profile.customBusinessType || '';
  const category = getBusinessCategory(categoryId);
  const template = getBusinessTemplate(categoryId, subCategoryId);
  const typeLabel = getBusinessTypeLabel(categoryId, customBusinessType);
  const specialization =
    getSpecializationLabel(categoryId, subCategoryId, customBusinessType) ||
    profile.businessSpecialization ||
    profile.type;
  const scale = configuration.scale || profile.scale || 'kecil';
  const businessName = profile.name || 'Usaha Anda';

  return {
    profile: {
      ...profile,
      businessCategoryId: categoryId,
      businessSubCategory: subCategoryId,
      businessSpecialization: specialization,
      customBusinessType,
      scale,
    },
    configuration,
    template,
    categoryLabel: category?.name ?? 'Lainnya',
    typeLabel,
    specialization,
    scaleLabel: getScaleMeta(scale).label,
    insights: buildTemplateInsights(template, businessName, typeLabel),
  };
};
