import { useEffect, useMemo, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/States';
import { DynamicAttributeField } from '../../components/shared/DynamicAttributeField';
import type { AttributeValue, Category, Product, ProductStatus } from '../../types';
import { uid } from '../../utils/format';

interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  categories: Category[];
  initial: Product | null;
  onSave: (product: Product) => void;
}

const emptyAttrs = (category: Category | undefined): Record<string, AttributeValue> => {
  const result: Record<string, AttributeValue> = {};
  category?.attributes.forEach((attr) => {
    result[attr.id] = attr.type === 'boolean' ? false : '';
  });
  return result;
};

export function ProductFormModal({ open, onClose, categories, initial, onSave }: ProductFormModalProps) {
  const activeCategories = useMemo(
    () => categories.filter((c) => c.scope === 'product' && (!c.archived || c.id === initial?.categoryId)),
    [categories, initial],
  );

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState<ProductStatus>('aktif');
  const [description, setDescription] = useState('');
  const [attributes, setAttributes] = useState<Record<string, AttributeValue>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setName(initial.name);
      setCategoryId(initial.categoryId);
      setStatus(initial.status);
      setDescription(initial.description);
      setAttributes({ ...initial.attributes });
    } else {
      const defaultCategory = activeCategories[0];
      setName('');
      setCategoryId(defaultCategory?.id ?? '');
      setStatus('aktif');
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
    if (!name.trim()) nextErrors.name = 'Nama produk/layanan wajib diisi.';
    if (!categoryId) nextErrors.categoryId = 'Pilih kategori produk/layanan.';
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
    const cleaned: Record<string, AttributeValue> = {};
    selectedCategory?.attributes.forEach((attr) => {
      const value = attributes[attr.id];
      if (value !== undefined && value !== '') cleaned[attr.id] = value;
    });
    onSave({
      id: initial?.id ?? uid('prd'),
      name: name.trim(),
      categoryId,
      status,
      description: description.trim(),
      attributes: cleaned,
      createdAt: initial?.createdAt ?? new Date().toISOString().slice(0, 10),
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit Produk / Layanan' : 'Tambah Produk / Layanan'}
      description="Nama field menyesuaikan jenis usaha dan atribut kategori yang Anda atur sendiri."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button onClick={handleSave}>{initial ? 'Simpan Perubahan' : 'Simpan Produk'}</Button>
        </>
      }
    >
      {activeCategories.length === 0 ? (
        <EmptyState
          title="Belum ada kategori produk"
          description="Buat kategori produk/layanan terlebih dahulu di menu Kategori & Atribut."
        />
      ) : (
        <div className="space-y-4">
          <Input
            label="Nama produk / layanan"
            required
            placeholder="Contoh: Nasi Goreng Kampung"
            value={name}
            error={errors.name}
            onChange={(event) => setName(event.target.value)}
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
            <Select
              label="Status"
              required
              value={status}
              onChange={(event) => setStatus(event.target.value as ProductStatus)}
            >
              <option value="aktif">Aktif</option>
              <option value="nonaktif">Nonaktif</option>
            </Select>
          </div>

          <Textarea
            label="Deskripsi"
            rows={3}
            placeholder="Deskripsi singkat produk atau layanan."
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />

          {selectedCategory && selectedCategory.attributes.length > 0 && (
            <div className="rounded-xl border border-line bg-canvas/50 p-4">
              <div className="mb-3">
                <p className="text-xs font-bold text-ink">Atribut {selectedCategory.name}</p>
                <p className="mt-0.5 text-[11px] text-muted">Anda dapat mengubah daftar atribut di menu Kategori & Atribut.</p>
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
