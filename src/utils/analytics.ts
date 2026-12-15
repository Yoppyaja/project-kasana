import {
  activityTrend,
  comparisonMetrics,
  performanceSeries,
} from '../data/mockData';
import type {
  Activity,
  ActivityStatus,
  ComparisonMetric,
  DashboardInsights,
  PerformancePoint,
  TrendPoint,
} from '../types';
import { getBusinessDisplayContext } from './businessContext';
import { toNumber } from './format';

export type PeriodKey = 'mingguan' | 'bulanan' | 'tahunan';

export interface PerformanceSummary {
  totalPenjualan: number;
  totalTarget: number;
  totalAktivitas: number;
  achievement: number;
  growth: number;
  averagePerPoint: number;
  best: PerformancePoint;
}

export const getSeries = (period: PeriodKey): PerformancePoint[] => performanceSeries[period];

export const getPerformanceSummary = (period: PeriodKey): PerformanceSummary => {
  const series = getSeries(period);
  const totalPenjualan = series.reduce((acc, p) => acc + p.penjualan, 0);
  const totalTarget = series.reduce((acc, p) => acc + p.target, 0);
  const totalAktivitas = series.reduce((acc, p) => acc + p.aktivitas, 0);
  const best = series.reduce((acc, p) => (p.penjualan > acc.penjualan ? p : acc), series[0]);
  const first = series[0]?.penjualan || 1;
  const last = series[series.length - 1]?.penjualan || 0;
  return {
    totalPenjualan,
    totalTarget,
    totalAktivitas,
    achievement: totalTarget ? (totalPenjualan / totalTarget) * 100 : 0,
    growth: ((last - first) / first) * 100,
    averagePerPoint: series.length ? totalPenjualan / series.length : 0,
    best,
  };
};

export const getComparison = (): ComparisonMetric[] => comparisonMetrics;

export const getTrend = (): TrendPoint[] => activityTrend;

export const getActivityStats = (activities: Activity[]) => {
  const counts: Record<ActivityStatus, number> = { selesai: 0, berjalan: 0, tertunda: 0 };
  activities.forEach((a) => {
    counts[a.status] += 1;
  });
  const total = activities.length;
  return {
    total,
    counts,
    completionRate: total ? (counts.selesai / total) * 100 : 0,
  };
};

export const groupActivitiesByMonth = (activities: Activity[]) => {
  const map = new Map<string, number>();
  activities.forEach((a) => {
    const key = a.date.slice(0, 7);
    map.set(key, (map.get(key) ?? 0) + 1);
  });
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) => {
      const [year, m] = month.split('-');
      const label = new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(new Date(Number(year), Number(m) - 1, 1));
      return { label, count };
    });
};

export const getDashboardInsights = (): DashboardInsights => getBusinessDisplayContext().insights;

export const getAttributeNumericTotal = (
  activities: Activity[],
  attributeId: string,
): number => activities.reduce((acc, a) => acc + toNumber(a.attributes[attributeId]), 0);

export const getKpiSnapshot = (activities: Activity[]) => {
  const stats = getActivityStats(activities);
  const monthly = getPerformanceSummary('bulanan');
  const prevPenjualan = getSeries('bulanan').at(-2)?.penjualan ?? 0;
  const currentPenjualan = getSeries('bulanan').at(-1)?.penjualan ?? 0;
  const salesGrowth = prevPenjualan ? ((currentPenjualan - prevPenjualan) / prevPenjualan) * 100 : 0;
  const activeActivities = activities.filter((a) => a.status !== 'tertunda').length;
  return {
    stats,
    salesGrowth,
    currentPenjualan,
    activeActivities,
    completionRate: stats.completionRate,
    achievement: monthly.achievement,
  };
};
