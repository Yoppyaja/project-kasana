import { useMemo, useState } from 'react';
import { CalendarDays, Eye, Filter, Pencil, Plus, Trash2, X } from 'lucide-react';
import { formatAttributeValue } from '../../components/shared/DynamicAttributeField';
import { ActivityStatusBadge } from '../../components/shared/StatusBadge';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Modal } from '../../components/ui/Modal';
import { PageHeader } from '../../components/ui/PageHeader';
import { SearchInput } from '../../components/ui/SearchInput';
import { EmptyState, PageLoading } from '../../components/ui/States';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '../../components/ui/Table';
import { useSimulatedLoading } from '../../hooks/useSimulatedLoading';
import { useToast } from '../../hooks/useToast';
import {
  deleteActivity,
  getActivities,
  getCategories,
  upsertActivity,
} from '../../services/storage';
import type { Activity } from '../../types';
import { formatDate, formatShortDate } from '../../utils/format';
import { ActivityFormModal } from './ActivityFormModal';

export function ActivitiesPage() {
  const loading = useSimulatedLoading();
  const { pushToast } = useToast();
  const [activities, setActivities] = useState<Activity[]>(() => getActivities());
  const [categories] = useState(() => getCategories());
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Activity | null>(null);
  const [detail, setDetail] = useState<Activity | null>(null);
  const [deleting, setDeleting] = useState<Activity | null>(null);

  const activityCategories = useMemo(
    () => categories.filter((c) => c.scope === 'activity' && !c.archived),
    [categories],
  );

  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? 'Tanpa kategori';

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activities
      .filter((activity) => {
        const matchSearch =
          !q ||
          activity.title.toLowerCase().includes(q) ||
          activity.description.toLowerCase().includes(q) ||
          categoryName(activity.categoryId).toLowerCase().includes(q);
        const matchCategory = !categoryFilter || activity.categoryId === categoryFilter;
        const matchDate = !dateFilter || activity.date === dateFilter;
        return matchSearch && matchCategory && matchDate;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activities, categories, search, categoryFilter, dateFilter]);

  const hasFilter = Boolean(search || categoryFilter || dateFilter);

  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('');
    setDateFilter('');
  };

  if (loading) return <PageLoading />;

  const handleSave = (activity: Activity) => {
    upsertActivity(activity);
    setActivities(getActivities());
    pushToast(editing ? 'Aktivitas berhasil diperbarui.' : 'Aktivitas baru berhasil dicatat.', 'success');
    setEditing(null);
  };

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (activity: Activity) => {
    setEditing(activity);
    setFormOpen(true);
  };

  const handleDelete = () => {
    if (!deleting) return;
    deleteActivity(deleting.id);
    setActivities(getActivities());
    pushToast('Aktivitas berhasil dihapus.', 'info');
    setDeleting(null);
  };

  const stats = {
    selesai: activities.filter((a) => a.status === 'selesai').length,
    berjalan: activities.filter((a) => a.status === 'berjalan').length,
    tertunda: activities.filter((a) => a.status === 'tertunda').length,
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Operasional"
        title="Pencatatan Aktivitas"
        description="Catat kegiatan usaha sehari-hari. Atribut aktivitas menyesuaikan kategori yang Anda buat sendiri."
        actions={
          <Button icon={<Plus size={15} />} onClick={openCreate}>
            Tambah Aktivitas
          </Button>
        }
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <SummaryPill label="Selesai" value={stats.selesai} dot="bg-emerald-500" />
        <SummaryPill label="Berjalan" value={stats.berjalan} dot="bg-sky-500" />
        <SummaryPill label="Tertunda" value={stats.tertunda} dot="bg-amber-500" />
      </div>

      <Card padding="lg">
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Cari judul, deskripsi, atau kategori..."
            className="w-full lg:max-w-sm"
          />
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted">
              <Filter size={14} /> Filter
            </div>
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="h-10 rounded-xl border border-line bg-surface px-3 text-xs font-medium text-ink focus-ring"
            >
              <option value="">Semua kategori</option>
              {activityCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <div className="relative">
              <CalendarDays size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="date"
                value={dateFilter}
                onChange={(event) => setDateFilter(event.target.value)}
                aria-label="Filter tanggal aktivitas"
                className="h-10 rounded-xl border border-line bg-surface pl-8 pr-3 text-xs font-medium text-ink focus-ring"
              />
            </div>
            {hasFilter && (
              <Button variant="ghost" size="sm" icon={<X size={13} />} onClick={resetFilters}>
                Reset
              </Button>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<CalendarDays size={22} />}
            title={hasFilter ? 'Tidak ada aktivitas yang cocok' : 'Belum ada aktivitas tercatat'}
            description={
              hasFilter
                ? 'Coba ubah kata kunci atau reset filter untuk melihat seluruh aktivitas.'
                : 'Mulai catat aktivitas pertama usaha Anda agar performa dapat dianalisis.'
            }
            action={
              hasFilter ? (
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  Reset filter
                </Button>
              ) : (
                <Button size="sm" icon={<Plus size={14} />} onClick={openCreate}>
                  Tambah Aktivitas
                </Button>
              )
            }
          />
        ) : (
          <>
            <Table>
              <TableHead>
                <TableRow className="hover:bg-transparent">
                  <TableHeaderCell>Aktivitas</TableHeaderCell>
                  <TableHeaderCell>Kategori</TableHeaderCell>
                  <TableHeaderCell>Tanggal</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell className="text-right">Aksi</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((activity) => (
                  <TableRow key={activity.id}>
                    <TableCell>
                      <p className="max-w-md truncate text-[13px] font-semibold text-ink">{activity.title}</p>
                      <p className="mt-0.5 max-w-md truncate text-[11px] text-muted">
                        {activity.description || 'Tanpa deskripsi'}
                      </p>
                    </TableCell>
                    <TableCell>
                      <Badge tone="navy">{categoryName(activity.categoryId)}</Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-muted">
                      {formatShortDate(activity.date)}
                    </TableCell>
                    <TableCell>
                      <ActivityStatusBadge status={activity.status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <IconAction label="Lihat detail" onClick={() => setDetail(activity)}>
                          <Eye size={15} />
                        </IconAction>
                        <IconAction label="Edit aktivitas" onClick={() => openEdit(activity)}>
                          <Pencil size={15} />
                        </IconAction>
                        <IconAction label="Hapus aktivitas" danger onClick={() => setDeleting(activity)}>
                          <Trash2 size={15} />
                        </IconAction>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <p className="mt-3 text-[11px] text-muted">
              Menampilkan {filtered.length} dari {activities.length} aktivitas.
            </p>
          </>
        )}
      </Card>

      <ActivityFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        categories={categories}
        initial={editing}
        onSave={handleSave}
      />

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail?.title ?? 'Detail Aktivitas'}
        description={detail ? `${formatDate(detail.date, true)} · ${categoryName(detail.categoryId)}` : undefined}
        size="md"
      >
        {detail && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <ActivityStatusBadge status={detail.status} />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Deskripsi</p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink">{detail.description || 'Tidak ada deskripsi.'}</p>
            </div>
            <div className="rounded-xl border border-line bg-canvas/50 p-4">
              <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-muted">Atribut aktivitas</p>
              {Object.keys(detail.attributes).length === 0 ? (
                <p className="text-xs text-muted">Tidak ada atribut tambahan yang diisi.</p>
              ) : (
                <dl className="grid gap-3 sm:grid-cols-2">
                  {Object.entries(detail.attributes).map(([attrId, value]) => {
                    const attribute = categories
                      .find((c) => c.id === detail.categoryId)
                      ?.attributes.find((a) => a.id === attrId);
                    return (
                      <div key={attrId} className="rounded-lg border border-line bg-surface px-3 py-2.5">
                        <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">
                          {attribute?.name ?? attrId}
                        </dt>
                        <dd className="mt-1 text-xs font-semibold text-ink">
                          {formatAttributeValue(attribute, value)}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Hapus aktivitas?"
        description={`Aktivitas "${deleting?.title ?? ''}" akan dihapus permanen dari catatan usaha.`}
        confirmLabel="Hapus"
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}

function SummaryPill({ label, value, dot }: { label: string; value: number; dot: string }) {
  return (
    <Card padding="sm" className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-xs font-medium text-muted">
        <span className={`h-2 w-2 rounded-full ${dot}`} /> {label}
      </span>
      <span className="text-lg font-bold text-ink">{value}</span>
    </Card>
  );
}

function IconAction({
  label,
  onClick,
  danger = false,
  children,
}: {
  label: string;
  onClick: () => void;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`rounded-lg p-2 transition ${
        danger ? 'text-muted hover:bg-red-50 hover:text-red-600' : 'text-muted hover:bg-canvas hover:text-navy'
      }`}
    >
      {children}
    </button>
  );
}
