import { useEffect, useMemo, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/States';
import { DynamicAttributeField } from '../../components/shared/DynamicAttributeField';
import type { Activity, ActivityStatus, AttributeValue, Category } from '../../types';
import { todayISO, uid } from '../../utils/format';

interface ActivityFormModalProps {
  open: boolean;
  onClose: () => void;
  categories: Category[];
  initial: Activity | null;
  onSave: (activity: Activity) => void;
}

const emptyAttrs = (category: Category | undefined): Record<string, AttributeValue> => {
  const result: Record<string, AttributeValue> = {};
  category?.attributes.forEach((attr) => {
    result[attr.id] = attr.type === 'boolean' ? false : '';
  });
  return result;
};

export function ActivityFormModal({ open, onClose, categories, initial, onSave }: ActivityFormModalProps) {
  const activeCategories = useMemo(
    () => categories.filter((c) => c.scope === 'activity' && (!c.archived || c.id === initial?.categoryId)),
    [categories, initial],
  );

  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(todayISO());
  const [status, setStatus] = useState<ActivityStatus>('selesai');
  const [description, setDescription] = useState('');
  const [attributes, setAttributes] = useState<Record<string, AttributeValue>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setTitle(initial.title);
      setCategoryId(initial.categoryId);
      setDate(initial.date);
      setStatus(initial.status);
      setDescription(initial.description);
      setAttributes({ ...initial.attributes });
    } else {
      const defaultCategory = activeCategories[0];
      setTitle('');
      setCategoryId(defaultCategory?.id ?? '');
      setDate(todayISO());
      setStatus('selesai');
      setDescription('');
      setAttributes(emptyAttrs(defaultCategory));
    }
    setErrors({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial]);

  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === categoryId),
    [categories, categoryId],
  );

  const handleCategoryChange = (nextId: string) => {
    setCategoryId(nextId);
    const category = categories.find((c) => c.id === nextId);
    const nextAttrs = emptyAttrs(category);
    Object.keys(nextAttrs).forEach((key) => {
      if (attributes[key] !== undefined && attributes[key] !== '') nextAttrs[key] = attributes[key];
    });
    setAttributes(nextAttrs);
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (!title.trim()) nextErrors.title = 'Judul aktivitas wajib diisi.';
    if (!categoryId) nextErrors.categoryId = 'Pilih kategori aktivitas.';
    if (!date) nextErrors.date = 'Tanggal aktivitas wajib diisi.';
    selectedCategory?.attributes.forEach((attr) => {
      const value = attributes[attr.id];
      if (attr.required) {
        if (attr.type === 'boolean') {
          if (!value) nextErrors[attr.id] = `${attr.name} harus dikonfirmasi.`;
        } else if (value === undefined || value === '' || (attr.type === 'number' && Number.isNaN(Number(value)))) {
          nextErrors[attr.id] = `${attr.name} wajib diisi.`;
        }
      }
    });
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const cleanedAttributes: Record<string, AttributeValue> = {};
    selectedCategory?.attributes.forEach((attr) => {
      const value = attributes[attr.id];
      if (value !== undefined && value !== '') cleanedAttributes[attr.id] = value;
    });
    onSave({
      id: initial?.id ?? uid('act'),
      title: title.trim(),
      categoryId,
      date,
      status,
      description: description.trim(),
      attributes: cleanedAttributes,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit Aktivitas Usaha' : 'Tambah Aktivitas Usaha'}
      description="Field atribut menyesuaikan kategori yang dipilih agar fleksibel untuk berbagai jenis UMKM."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button onClick={handleSave}>{initial ? 'Simpan Perubahan' : 'Simpan Aktivitas'}</Button>
        </>
      }
    >
      {activeCategories.length === 0 ? (
        <EmptyState
          title="Belum ada kategori aktivitas"
          description="Buat kategori aktivitas terlebih dahulu di menu Kategori & Atribut."
        />
      ) : (
        <div className="space-y-4">
          <Input
            label="Judul aktivitas"
            required
            placeholder="Contoh: Produksi batch pagi"
            value={title}
            error={errors.title}
            onChange={(event) => setTitle(event.target.value)}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Kategori"
              required
              value={categoryId}
              error={errors.categoryId}
              onChange={(event) => handleCategoryChange(event.target.value)}
            >
              <option value="">Pilih kategori</option>
              {activeCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                  {category.archived ? ' (arsip)' : ''}
                </option>
              ))}
            </Select>
            <Input
              label="Tanggal"
              type="date"
              required
              value={date}
              error={errors.date}
              onChange={(event) => setDate(event.target.value)}
            />
          </div>

          <Select
            label="Status"
            required
            value={status}
            onChange={(event) => setStatus(event.target.value as ActivityStatus)}
          >
            <option value="selesai">Selesai</option>
            <option value="berjalan">Berjalan</option>
            <option value="tertunda">Tertunda</option>
          </Select>

          <Textarea
            label="Deskripsi aktivitas"
            rows={3}
            placeholder="Catatan singkat mengenai aktivitas yang dilakukan."
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />

          {selectedCategory && selectedCategory.attributes.length > 0 && (
            <div className="rounded-xl border border-line bg-canvas/40 p-4">
              <div className="mb-3">
                <p className="text-xs font-bold text-ink">Atribut {selectedCategory.name}</p>
                <p className="mt-0.5 text-[11px] text-muted">
                  Atribut ini diatur di menu Kategori & Atribut.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {selectedCategory.attributes.map((attribute) => (
                  <DynamicAttributeField
                    key={attribute.id}
                    attribute={attribute}
                    value={attributes[attribute.id]}
                    error={errors[attribute.id]}
                    onChange={(value) =>
                      setAttributes((prev) => ({
                        ...prev,
                        [attribute.id]: value,
                      }))
                    }
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
