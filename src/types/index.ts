export type BusinessType = 'Kuliner' | 'Fashion' | 'Retail' | 'Jasa' | 'Produksi' | 'Lainnya';
export type BusinessScale = 'mikro' | 'kecil' | 'menengah' | 'besar';
export type BusinessCategoryId = 'fashion' | 'kuliner' | 'retail' | 'jasa' | 'produksi' | 'lainnya';

export interface OwnerInfo {
  name: string;
  email: string;
  phone: string;
}

export interface BusinessProfile {
  name: string;
  type: BusinessType;
  description: string;
  location: string;
  scale: BusinessScale;
  foundedYear: number;
  owner: OwnerInfo;
  businessCategoryId?: BusinessCategoryId;
  businessSubCategory?: string;
  businessSpecialization?: string;
  customBusinessType?: string;
}

export interface BusinessSubCategory {
  id: string;
  name: string;
  description?: string;
}

export interface BusinessCategory {
  id: BusinessCategoryId;
  name: string;
  description: string;
  subCategories: BusinessSubCategory[];
}

export interface EnabledFeatures {
  stockManagement: boolean;
  advancedAnalysis: boolean;
  businessInsights: boolean;
}

export interface BusinessConfiguration {
  userId: string;
  onboardingCompleted: boolean;
  scale: BusinessScale | '';
  businessCategory: BusinessCategoryId | '';
  businessSubCategory: string;
  customBusinessType: string;
  stockManagement: boolean;
  enabledFeatures: EnabledFeatures;
  createdAt: string;
  updatedAt: string;
}

export interface OnboardingDraft {
  businessName: string;
  description: string;
  location: string;
  foundedYear: number;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  scale: BusinessScale | '';
  businessCategory: BusinessCategoryId | '';
  businessSubCategory: string;
  customBusinessType: string;
  selectedTemplateCategories: string[] | null;
  stockManagement: boolean | null;
  enabledFeatures: EnabledFeatures | null;
  configurationReady: boolean;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  password?: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export type AttributeType = 'text' | 'number' | 'dropdown' | 'date' | 'boolean';
export type CategoryScope = 'activity' | 'product';

export interface AttributeDef {
  id: string;
  name: string;
  type: AttributeType;
  options: string[];
  required: boolean;
}

export interface CustomAttribute extends AttributeDef {
  isCustom?: boolean;
  templateKey?: string;
}

export interface Category {
  id: string;
  name: string;
  scope: CategoryScope;
  description: string;
  archived: boolean;
  attributes: AttributeDef[];
  createdAt: string;
  isCustom?: boolean;
  templateKey?: string;
}

export interface CustomCategory extends Category {
  attributes: CustomAttribute[];
  isCustom: boolean;
}

export type AttributeValue = string | number | boolean;

export type ActivityStatus = 'selesai' | 'berjalan' | 'tertunda';

export interface Activity {
  id: string;
  title: string;
  categoryId: string;
  date: string;
  status: ActivityStatus;
  description: string;
  attributes: Record<string, AttributeValue>;
}

export type ProductStatus = 'aktif' | 'nonaktif';

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  description: string;
  status: ProductStatus;
  attributes: Record<string, AttributeValue>;
  createdAt: string;
}

export type Priority = 'tinggi' | 'sedang' | 'rendah';
export type RecommendationStatus = 'baru' | 'diterapkan' | 'ditunda';

export interface Recommendation {
  id: string;
  title: string;
  category: string;
  priority: Priority;
  problem: string;
  action: string;
  reason: string;
  impact: string;
  status: RecommendationStatus;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  tone: 'info' | 'warning' | 'success';
}

export interface DisplaySettings {
  compactMode: boolean;
  showHints: boolean;
  accent: 'navy' | 'slate';
}

export interface NotificationSettings {
  emailDigest: boolean;
  lowPerformanceAlert: boolean;
  recommendationAlert: boolean;
  weeklyReminder: boolean;
}

export interface BusinessSettings {
  defaultPeriod: 'mingguan' | 'bulanan' | 'tahunan';
  showArchivedCategories: boolean;
  currencyLabel: string;
}

export interface AppSettings {
  display: DisplaySettings;
  notifications: NotificationSettings;
  business: BusinessSettings;
}

export interface PerformancePoint {
  label: string;
  penjualan: number;
  target: number;
  aktivitas: number;
}

export interface PerformanceSeries {
  mingguan: PerformancePoint[];
  bulanan: PerformancePoint[];
  tahunan: PerformancePoint[];
}

export interface TrendPoint {
  label: string;
  aktivitas: number;
  selesai: number;
}

export interface InsightItem {
  title: string;
  detail: string;
  tone: 'positive' | 'warning' | 'neutral';
}

export interface DashboardInsights {
  summary: string;
  attention: InsightItem[];
  opportunities: InsightItem[];
}

export interface ComparisonMetric {
  label: string;
  current: number;
  previous: number;
  unit: string;
}

export interface ReportNarrative {
  performance: string;
  activities: string;
  analysis: string[];
  recommendations: string[];
}
