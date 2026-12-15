import { useMemo, useState } from 'react';
import { Eye, Package, Pencil, Plus, Tag, Trash2, X } from 'lucide-react';
import { formatAttributeValue } from '../../components/shared/DynamicAttributeField';
import { ProductStatusBadge } from '../../components/shared/StatusBadge';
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
  deleteProduct,
  getCategories,
  getProducts,
  upsertProduct,
} from '../../services/storage';
import type { Product } from '../../types';
import { formatShortDate } from '../../utils/format';
import { ProductFormModal } from './ProductFormModal';

export function ProductsPage() {
  const loading = useSimulatedLoading();
  const { pushToast } = useToast();
  const [products, setProducts] = useState<Product[]>(() => getProducts());
  const [categories] = useState(() => getCategories());
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [detail, setDetail] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);

  const productCategories = useMemo(
    () => categories.filter((c) => c.scope === 'product' && !c.archived),
    [categories],
  );

  const categoryOf = (id: string) => categories.find((c) => c.id === id);
  const categoryName = (id: string) => categoryOf(id)?.name ?? 'Tanpa kategori';

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        categoryName(product.categoryId).toLowerCase().includes(q);
      const matchCategory = !categoryFilter || product.categoryId === categoryFilter;
      const matchStatus = !statusFilter || product.status === statusFilter;
      return matchSearch && matchCategory && matchStatus;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, categories, search, categoryFilter, statusFilter]);

  const hasFilter = Boolean(search || categoryFilter || statusFilter);

  if (loading) return <PageLoading />;

  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('');
    setStatusFilter('');
  };

  const handleSave = (product: Product) => {
    upsertProduct(product);
    setProducts(getProducts());
    pushToast(editing ? 'Produk/layanan berhasil diperbarui.' : 'Produk/layanan baru berhasil ditambahkan.', 'success');
    setEditing(null);
  };

  const handleDelete = () => {
    if (!deleting) return;
    deleteProduct(deleting.id);
    setProducts(getProducts());
    pushToast('Produk/layanan berhasil dihapus.', 'info');
    setDeleting(null);
  };

  const activeCount = products.filter((p) => p.status === 'aktif').length;

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Katalog Usaha"
        title="Produk & Layanan"
        description="Kelola katalog produk atau layanan. Struktur atribut mengikuti kategori yang Anda buat, sehingga fleksibel untuk berbagai jenis UMKM."
        actions={
          <Button icon={<Plus size={15} />} onClick={() => { setEditing(null); setFormOpen(true); }}>
            Tambah Produk / Layanan
          </Button>
        }
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <ProductStat label="Total katalog" value={products.length} icon={<Package size={16} />} />
        <ProductStat label="Aktif dijual" value={activeCount} icon={<Tag size={16} />} />
        <ProductStat label="Nonaktif" value={products.length - activeCount} icon={<X size={16} />} />
      </div>

      <Card padding="lg">
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Cari nama, deskripsi, atau kategori..."
            className="w-full lg:max-w-sm"
          />
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              aria-label="Filter kategori produk"
              className="h-10 rounded-xl border border-line bg-canvas/40 px-3 text-xs font-medium text-ink focus-ring"
            >
              <option value="">Semua kategori</option>
              {productCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter status produk"
              className="h-10 rounded-xl border border-line bg-canvas/40 px-3 text-xs font-medium text-ink focus-ring"
            >
              <option value="">Semua status</option>
              <option value="aktif">Aktif</option>
              <option value="nonaktif">Nonaktif</option>
            </select>
            {hasFilter && (
              <Button variant="ghost" size="sm" icon={<X size={13} />} onClick={resetFilters}>
                Reset
              </Button>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Package size={22} />}
            title={hasFilter ? 'Tidak ada produk yang cocok' : 'Katalog masih kosong'}
            description={
              hasFilter
                ? 'Coba ubah kata kunci atau reset filter untuk melihat seluruh katalog.'
                : 'Tambahkan produk atau layanan pertama Anda agar dapat dianalisis.'
            }
            action={
              hasFilter ? (
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  Reset filter
                </Button>
              ) : (
                <Button size="sm" icon={<Plus size={14} />} onClick={() => { setEditing(null); setFormOpen(true); }}>
                  Tambah Produk
                </Button>
              )
            }
          />
        ) : (
          <>
            <Table>
              <TableHead>
                <TableRow className="hover:bg-transparent">
                  <TableHeaderCell>Produk / Layanan</TableHeaderCell>
                  <TableHeaderCell>Kategori</TableHeaderCell>
                  <TableHeaderCell>Atribut</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell>Ditambahkan</TableHeaderCell>
                  <TableHeaderCell className="text-right">Aksi</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((product) => {
                  const category = categoryOf(product.categoryId);
                  const attrEntries = Object.entries(product.attributes).slice(0, 2);
                  return (
                    <TableRow key={product.id}>
                      <TableCell>
                        <p className="max-w-xs truncate text-[13px] font-semibold text-ink">{product.name}</p>
                        <p className="mt-0.5 max-w-xs truncate text-[11px] text-muted">
                          {product.description || 'Tanpa deskripsi'}
                        </p>
                      </TableCell>
                      <TableCell>
                        <Badge tone="navy">{categoryName(product.categoryId)}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1.5">
                          {attrEntries.length === 0 ? (
                            <span className="text-[11px] text-muted">-</span>
                          ) : (
                            attrEntries.map(([attrId, value]) => {
                              const attr = category?.attributes.find((a) => a.id === attrId);
                              return (
                                <span
                                  key={attrId}
                                  className="rounded-md bg-canvas px-2 py-0.5 text-[10px] font-medium text-muted"
                                >
                                  {attr?.name ?? attrId}: {formatAttributeValue(attr, value)}
                                </span>
                              );
                            })
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <ProductStatusBadge status={product.status} />
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-muted">
                        {formatShortDate(product.createdAt)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <IconAction label="Lihat detail" onClick={() => setDetail(product)}>
                            <Eye size={15} />
                          </IconAction>
                          <IconAction label="Edit produk" onClick={() => { setEditing(product); setFormOpen(true); }}>
                            <Pencil size={15} />
                          </IconAction>
                          <IconAction label="Hapus produk" danger onClick={() => setDeleting(product)}>
                            <Trash2 size={15} />
                          </IconAction>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            <p className="mt-3 text-[11px] text-muted">
              Menampilkan {filtered.length} dari {products.length} produk/layanan.
            </p>
          </>
        )}
      </Card>

      <ProductFormModal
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
        title={detail?.name ?? 'Detail Produk'}
        description={detail ? `${categoryName(detail.categoryId)} · Ditambahkan ${formatShortDate(detail.createdAt)}` : undefined}
        size="md"
      >
        {detail && (
          <div className="space-y-4">
            <ProductStatusBadge status={detail.status} />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Deskripsi</p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink">{detail.description || 'Tidak ada deskripsi.'}</p>
            </div>
            <div className="rounded-xl border border-line bg-canvas/50 p-4">
              <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-muted">Atribut produk</p>
              {Object.keys(detail.attributes).length === 0 ? (
                <p className="text-xs text-muted">Tidak ada atribut tambahan yang diisi.</p>
              ) : (
                <dl className="grid gap-3 sm:grid-cols-2">
                  {Object.entries(detail.attributes).map(([attrId, value]) => {
                    const attribute = categoryOf(detail.categoryId)?.attributes.find((a) => a.id === attrId);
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
        title="Hapus produk/layanan?"
        description={`"${deleting?.name ?? ''}" akan dihapus permanen dari katalog usaha.`}
        confirmLabel="Hapus"
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}

function ProductStat({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
  return (
    <Card padding="sm" className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-xs font-medium text-muted">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-navy/[0.06] text-navy">{icon}</span>
        {label}
      </span>
      <span className="text-lg font-extrabold text-ink">{value}</span>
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
