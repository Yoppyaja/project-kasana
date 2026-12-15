import { reportNarrative } from '../data/mockData';
import type { ReportNarrative } from '../types';
import { getActivities, getBusinessProfile, getProducts } from './storage';

export { getActivities, getBusinessProfile };

export const getProductCount = () => getProducts().length;

export const getReportNarrative = (): ReportNarrative => reportNarrative;
