import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays } from 'lucide-react';
import { ActivityStatusBadge } from '../shared/StatusBadge';
import { Card, CardHeading } from '../ui/Card';
import { EmptyState } from '../ui/States';
import type { Activity, Category } from '../../types';
import { formatDate } from '../../utils/format';

export function RecentActivities({
  activities,
  categories,
}: {
  activities: Activity[];
  categories: Category[];
}) {
  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? 'Tanpa kategori';
  const recent = [...activities]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  return (
    <Card padding="lg" className="h-full">
      <CardHeading
        title="Aktivitas Terbaru"
        description="Catatan aktivitas usaha yang terakhir dicatat."
        action={
          <Link
            to="/activities"
            className="inline-flex items-center gap-1 text-xs font-semibold text-navy hover:underline"
          >
            Lihat semua <ArrowRight size={13} />
          </Link>
        }
      />

      {recent.length === 0 ? (
        <EmptyState
          title="Belum ada aktivitas"
          description="Mulai catat aktivitas usaha Anda agar performa bisnis dapat dianalisis."
          icon={<CalendarDays size={22} />}
          action={
            <Link
              to="/activities"
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy px-4 py-2 text-xs font-semibold text-white"
            >
              Tambah aktivitas
            </Link>
          }
        />
      ) : (
        <ul className="divide-y divide-line">
          {recent.map((activity) => (
            <li key={activity.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-ink">{activity.title}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted">
                  <span>{formatDate(activity.date, true)}</span>
                  <span className="h-1 w-1 rounded-full bg-slate-300" />
                  <span>{categoryName(activity.categoryId)}</span>
                </div>
              </div>
              <ActivityStatusBadge status={activity.status} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
