import { useMemo, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  Check,
  FolderOpen,
  Pencil,
  Plus,
  Tags,
  Trash2,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { PageHeader } from '../../components/ui/PageHeader';
import { Toggle } from '../../components/ui/Toggle';
import { EmptyState, PageLoading } from '../../components/ui/States';
import { useSimulatedLoading } from '../../hooks/useSimulatedLoading';
import { useToast } from '../../hooks/useToast';
import {
  deleteCategory,
  getActivities,
  getCategories,
  getProducts,
  getSettings,
  setCategoryArchived,
  upsertCategory,
} from '../../services/storage';
import type { AttributeDef, AttributeType, Category, CategoryScope } from '../../types';
import { todayISO, uid } from '../../utils/format';

const typeLabels: Record<AttributeType, string> = {
  text: 'Text',
  number: 'Number',
  dropdown: 'Dropdown',
  date: 'Date',
  boolean: 'Boolean',
};

const typeTones: Record<AttributeType, 'neutral' | 'info' | 'purple' | 'navy' | 'warning'> = {
  text: 'neutral',
  number: 'info',
  dropdown: 'purple',
  date: 'navy',
  boolean: 'warning',
};

export function CategoriesPage() {
  const loading = useSimulatedLoading();
  const { pushToast } = useToast();
  const [categories, setCategories] = useState<Category[]>(() => getCategories());
  const [scopeTab, setScopeTab] = useState<'all' | CategoryScope>('all');
  const [showArchived, setShowArchived] = useState(() => getSettings().business.showArchivedCategories);

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catName, setCatName] = useState('');
  const [catScope, setCatScope] = useState<CategoryScope>('activity');
  const [catDescription, setCatDescription] = useState('');
  const [catErrors, setCatErrors] = useState<Record<string, string>>({});

  const [attrModalOpen, setAttrModalOpen] = useState(false);
  const [attrCategoryId, setAttrCategoryId] = useState('');
  const [editingAttr, setEditingAttr] = useState<AttributeDef | null>(null);
  const [attrName, setAttrName] = useState('');
  const [attrType, setAttrType] = useState<AttributeType>('text');
  const [attrRequired, setAttrRequired] = useState(false);
  const [attrOptions, setAttrOptions] = useState('');
  const [attrErrors, setAttrErrors] = useState<Record<string, string>>({});

  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [deletingAttribute, setDeletingAttribute] = useState<{ categoryId: string; attribute: AttributeDef } | null>(
    null,
  );

  const filtered = useMemo(
    () =>
      categories.filter((category) => {
        const matchScope = scopeTab === 'all' || category.scope === scopeTab;
        const matchArchived = showArchived || !category.archived;
        return matchScope && matchArchived;
      }),
    [categories, scopeTab, showArchived],
  );

  if (loading) return <PageLoading />;

  const refresh = () => setCategories(getCategories());

  const openCreateCategory = () => {
    setEditingCat(null);
    setCatName('');
    setCatScope(scopeTab === 'product' ? 'product' : 'activity');
    setCatDescription('');
    setCatErrors({});
    setCatModalOpen(true);
  };

  const openEditCategory = (category: Category) => {
    setEditingCat(category);
    setCatName(category.name);
    setCatScope(category.scope);
    setCatDescription(category.description);
    setCatErrors({});
    setCatModalOpen(true);
  };

  const saveCategory = () => {
    const errors: Record<string, string> = {};
    if (!catName.trim()) errors.name = 'Nama kategori wajib diisi.';
    const duplicate = categories.some(
      (c) =>
        c.id !== editingCat?.id &&
        c.scope === catScope &&
        c.name.trim().toLowerCase() === catName.trim().toLowerCase(),
    );
    if (duplicate) errors.name = 'Kategori dengan nama yang sama sudah ada pada jenis ini.';
    if (!catDescription.trim()) errors.description = 'Deskripsi singkat kategori wajib diisi.';
    setCatErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const next: Category = editingCat
      ? {
          ...editingCat,
          name: catName.trim(),
          scope: catScope,
          description: catDescription.trim(),
        }
      : {
          id: uid('cat'),
          name: catName.trim(),
          scope: catScope,
          description: catDescription.trim(),
          archived: false,
          attributes: [],
          createdAt: todayISO(),
        };
    upsertCategory(next);
    refresh();
    setCatModalOpen(false);
    pushToast(editingCat ? 'Kategori berhasil diperbarui.' : 'Kategori baru berhasil dibuat.', 'success');
  };

  const toggleArchive = (category: Category) => {
    setCategoryArchived(category.id, !category.archived);
    refresh();
    pushToast(
      category.archived ? `Kategori "${category.name}" dipulihkan dari arsip.` : `Kategori "${category.name}" diarsipkan.`,
      'info',
    );
  };

  const requestDeleteCategory = (category: Category) => {
    const activityCount = getActivities().filter((a) => a.categoryId === category.id).length;
    const productCount = getProducts().filter((p) => p.categoryId === category.id).length;
    if (activityCount + productCount > 0) {
      pushToast(
        `Kategori masih digunakan oleh ${activityCount + productCount} data. Arsipkan kategori agar tetap aman.`,
        'error',
      );
      return;
    }
    setDeletingCategory(category);
  };

  const confirmDeleteCategory = () => {
    if (!deletingCategory) return;
    deleteCategory(deletingCategory.id);
    refresh();
    pushToast('Kategori berhasil dihapus.', 'info');
    setDeletingCategory(null);
  };

  const openCreateAttribute = (category: Category) => {
    setAttrCategoryId(category.id);
    setEditingAttr(null);
    setAttrName('');
    setAttrType('text');
    setAttrRequired(false);
    setAttrOptions('');
    setAttrErrors({});
    setAttrModalOpen(true);
  };

  const openEditAttribute = (category: Category, attribute: AttributeDef) => {
    setAttrCategoryId(category.id);
    setEditingAttr(attribute);
    setAttrName(attribute.name);
    setAttrType(attribute.type);
    setAttrRequired(attribute.required);
    setAttrOptions(attribute.options.join(', '));
    setAttrErrors({});
    setAttrModalOpen(true);
  };

  const saveAttribute = () => {
    const errors: Record<string, string> = {};
    if (!attrName.trim()) errors.name = 'Nama atribut wajib diisi.';
    const category = categories.find((c) => c.id === attrCategoryId);
    const duplicate = category?.attributes.some(
      (a) => a.id !== editingAttr?.id && a.name.trim().toLowerCase() === attrName.trim().toLowerCase(),
    );
    if (duplicate) errors.name = 'Nama atribut sudah ada di kategori ini.';
    const options = attrOptions
      .split(/[,\n]/)
      .map((option) => option.trim())
      .filter(Boolean);
    if (attrType === 'dropdown' && options.length === 0) {
      errors.options = 'Isi minimal satu pilihan untuk atribut dropdown.';
    }
    setAttrErrors(errors);
    if (Object.keys(errors).length > 0 || !category) return;

    const nextAttribute: AttributeDef = {
      id: editingAttr?.id ?? uid('attr'),
      name: attrName.trim(),
      type: attrType,
      required: attrRequired,
      options: attrType === 'dropdown' ? Array.from(new Set(options)) : [],
    };

    const nextAttributes = editingAttr
      ? category.attributes.map((a) => (a.id === editingAttr.id ? nextAttribute : a))
      : [...category.attributes, nextAttribute];

    upsertCategory({ ...category, attributes: nextAttributes });
    refresh();
    setAttrModalOpen(false);
    pushToast(editingAttr ? 'Atribut berhasil diperbarui.' : 'Atribut baru berhasil ditambahkan.', 'success');
  };

  const confirmDeleteAttribute = () => {
    if (!deletingAttribute) return;
    const category = categories.find((c) => c.id === deletingAttribute.categoryId);
    if (category) {
      upsertCategory({
        ...category,
        attributes: category.attributes.filter((a) => a.id !== deletingAttribute.attribute.id),
      });
      refresh();
      pushToast('Atribut berhasil dihapus.', 'info');
    }
    setDeletingAttribute(null);
  };

  const attrCategory = categories.find((c) => c.id === attrCategoryId);

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Struktur Data"
        title="Kategori & Atribut"
        description="Sesuaikan kategori dan atribut pencatatan dengan kebutuhan usaha Anda. Setiap kategori dapat memiliki atribut bertipe teks, angka, dropdown, tanggal, atau boolean."
        actions={
          <Button icon={<Plus size={15} />} onClick={openCreateCategory}>
            Buat Kategori
          </Button>
        }
      />

      <Card padding="md" className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-line bg-canvas p-1">
          {[
            { key: 'all' as const, label: 'Semua Kategori' },
            { key: 'activity' as const, label: 'Aktivitas' },
            { key: 'product' as const, label: 'Produk & Layanan' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setScopeTab(tab.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                scopeTab === tab.key ? 'bg-surface text-navy shadow-sm' : 'text-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-muted">Tampilkan kategori diarsipkan</span>
          <Toggle checked={showArchived} onChange={setShowArchived} label="Tampilkan kategori diarsipkan" />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card padding="lg">
          <EmptyState
            icon={<FolderOpen size={22} />}
            title={showArchived ? 'Belum ada kategori' : 'Belum ada kategori aktif'}
            description="Buat kategori untuk mengelompokkan aktivitas atau produk/layanan. Kategori arsip dapat ditampilkan lewat filter di atas."
            action={
              <Button size="sm" icon={<Plus size={14} />} onClick={openCreateCategory}>
                Buat Kategori
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {filtered.map((category) => (
            <Card key={category.id} padding="lg" className="flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy/[0.06] text-navy">
                    <Tags size={18} />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-ink">{category.name}</h3>
                      <Badge tone={category.scope === 'activity' ? 'navy' : 'purple'}>
                        {category.scope === 'activity' ? 'Aktivitas' : 'Produk & Layanan'}
                      </Badge>
                      {category.archived && <Badge tone="neutral">Arsip</Badge>}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{category.description}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => openEditCategory(category)}
                    aria-label="Edit kategori"
                    title="Edit kategori"
                    className="rounded-lg p-2 text-muted transition hover:bg-canvas hover:text-navy"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleArchive(category)}
                    aria-label={category.archived ? 'Pulihkan kategori' : 'Arsipkan kategori'}
                    title={category.archived ? 'Pulihkan dari arsip' : 'Arsipkan kategori'}
                    className="rounded-lg p-2 text-muted transition hover:bg-canvas hover:text-navy"
                  >
                    {category.archived ? <ArchiveRestore size={15} /> : <Archive size={15} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => requestDeleteCategory(category)}
                    aria-label="Hapus kategori"
                    title="Hapus kategori"
                    className="rounded-lg p-2 text-muted transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div className="mt-5 flex-1">
                <div className="mb-2.5 flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                    Atribut ({category.attributes.length})
                  </p>
                </div>
                {category.attributes.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-line bg-canvas/40 px-4 py-5 text-center">
                    <p className="text-xs font-medium text-muted">Belum ada atribut khusus.</p>
                    <p className="mt-1 text-[11px] text-muted">
                      Tambahkan atribut agar form pencatatan sesuai dengan {category.scope === 'activity' ? 'aktivitas' : 'produk'} usaha Anda.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-2">
                    {category.attributes.map((attribute) => (
                      <li
                        key={attribute.id}
                        className="group flex items-start justify-between gap-3 rounded-xl border border-line bg-canvas/40 px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="text-xs font-semibold text-ink">{attribute.name}</p>
                            {attribute.required && <span className="text-[10px] font-bold text-red-500">Wajib</span>}
                            <Badge tone={typeTones[attribute.type]}>{typeLabels[attribute.type]}</Badge>
                          </div>
                          {attribute.type === 'dropdown' && attribute.options.length > 0 && (
                            <p className="mt-1 text-[11px] leading-relaxed text-muted">
                              Pilihan: {attribute.options.join(' · ')}
                            </p>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => openEditAttribute(category, attribute)}
                            aria-label="Edit atribut"
                            title="Edit atribut"
                            className="rounded-lg p-1.5 text-muted transition hover:bg-surface hover:text-navy"
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingAttribute({ categoryId: category.id, attribute })}
                            aria-label="Hapus atribut"
                            title="Hapus atribut"
                            className="rounded-lg p-1.5 text-muted transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <Button
                variant="outline"
                size="sm"
                icon={<Plus size={14} />}
                className="mt-4 w-full border-dashed"
                onClick={() => openCreateAttribute(category)}
              >
                Tambah Atribut
              </Button>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title={editingCat ? 'Edit Kategori' : 'Buat Kategori Baru'}
        description="Kategori membantu mengelompokkan aktivitas dan produk sesuai jenis usaha Anda."
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setCatModalOpen(false)}>
              Batal
            </Button>
            <Button onClick={saveCategory}>{editingCat ? 'Simpan Perubahan' : 'Buat Kategori'}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Nama kategori"
            required
            placeholder="Contoh: Produksi Harian"
            value={catName}
            error={catErrors.name}
            onChange={(event) => setCatName(event.target.value)}
          />
          <Select
            label="Digunakan untuk"
            required
            value={catScope}
            disabled={Boolean(editingCat)}
            onChange={(event) => setCatScope(event.target.value as CategoryScope)}
          >
            <option value="activity">Aktivitas usaha</option>
            <option value="product">Produk / layanan</option>
          </Select>
          {editingCat && (
            <p className="text-[11px] text-muted">
              Jenis kategori tidak dapat diubah saat edit agar data yang sudah terkait tetap konsisten.
            </p>
          )}
          <Textarea
            label="Deskripsi kategori"
            required
            rows={3}
            placeholder="Jelaskan kegiatan atau produk yang masuk dalam kategori ini."
            value={catDescription}
            error={catErrors.description}
            onChange={(event) => setCatDescription(event.target.value)}
          />
        </div>
      </Modal>

      <Modal
        open={attrModalOpen}
        onClose={() => setAttrModalOpen(false)}
        title={editingAttr ? 'Edit Atribut' : 'Tambah Atribut'}
        description={attrCategory ? `Atribut untuk kategori "${attrCategory.name}".` : undefined}
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setAttrModalOpen(false)}>
              Batal
            </Button>
            <Button onClick={saveAttribute}>{editingAttr ? 'Simpan Perubahan' : 'Tambah Atribut'}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Nama atribut"
            required
            placeholder="Contoh: Jenis pakaian, Level pedas, Durasi"
            value={attrName}
            error={attrErrors.name}
            onChange={(event) => setAttrName(event.target.value)}
          />
          <Select
            label="Tipe atribut"
            required
            value={attrType}
            onChange={(event) => setAttrType(event.target.value as AttributeType)}
          >
            <option value="text">Text — teks bebas</option>
            <option value="number">Number — angka</option>
            <option value="dropdown">Dropdown — pilihan tetap</option>
            <option value="date">Date — tanggal</option>
            <option value="boolean">Boolean — ya / tidak</option>
          </Select>

          {attrType === 'dropdown' && (
            <Textarea
              label="Pilihan dropdown"
              required
              rows={3}
              placeholder="Pisahkan dengan koma atau baris baru. Contoh: S, M, L, XL"
              value={attrOptions}
              error={attrErrors.options}
              onChange={(event) => setAttrOptions(event.target.value)}
            />
          )}

          <div className="flex items-center justify-between rounded-xl border border-line bg-canvas/40 px-4 py-3">
            <div>
              <p className="text-xs font-semibold text-ink">Wajib diisi</p>
              <p className="mt-0.5 text-[11px] text-muted">Pengguna harus mengisi atribut ini saat mencatat data.</p>
            </div>
            <Toggle checked={attrRequired} onChange={setAttrRequired} label="Atribut wajib diisi" />
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-sky-800">
            <Check size={14} className="mt-0.5 shrink-0" />
            <span>
              Atribut bertipe {typeLabels[attrType]} akan tampil otomatis pada form pencatatan sesuai kategori ini.
            </span>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingCategory)}
        title="Hapus kategori?"
        description={`Kategori "${deletingCategory?.name ?? ''}" beserta atributnya akan dihapus permanen.`}
        confirmLabel="Hapus Kategori"
        onConfirm={confirmDeleteCategory}
        onClose={() => setDeletingCategory(null)}
      />

      <ConfirmDialog
        open={Boolean(deletingAttribute)}
        title="Hapus atribut?"
        description={`Atribut "${deletingAttribute?.attribute.name ?? ''}" tidak akan tampil lagi di form. Nilai lama pada data tetap tersimpan.`}
        confirmLabel="Hapus Atribut"
        onConfirm={confirmDeleteAttribute}
        onClose={() => setDeletingAttribute(null)}
      />
    </div>
  );
}
