import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, Package } from 'lucide-react';
import type { BusinessTemplate } from '../../data/businessMaster';
import type { Activity, Category, Product } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card, CardHeading } from '../ui/Card';
import { EmptyState } from '../ui/States';

interface BusinessTypeAnalysisProps {
  template: BusinessTemplate;
  products: Product[];
  categories: Category[];
  activities: Activity[];
  specialization: string;
}

export function BusinessTypeAnalysis({
  template,
  products,
  categories,
  activities,
  specialization,
}: BusinessTypeAnalysisProps) {
  const productCategories = categories.filter((category) => category.scope === 'product');
  const knownCategoryIds = new Set(productCategories.map((category) => category.id));
  const uncategorized = products.filter((product) => !knownCategoryIds.has(product.categoryId)).length;

  const stats = productCategories
    .map((category) => {
      const items = products.filter((product) => product.categoryId === category.id);
      return {
        id: category.id,
        name: category.name,
        total: items.length,
        active: items.filter((item) => item.status === 'aktif').length,
      };
    })
    .concat(
      uncategorized > 0
        ? [{ id: 'uncategorized', name: 'Tanpa kategori', total: uncategorized, active: 0 }]
        : [],
    )
    .sort((a, b) => b.total - a.total);

  const maxTotal = Math.max(1, ...stats.map((item) => item.total));
  const activeProducts = products.filter((product) => product.status === 'aktif').length;
  const usedCategories = stats.filter((item) => item.total > 0);
  const topCategory = usedCategories[0];
  const focusAttributes = template.productCategories[0]?.attributes ?? [];
  const totalTargetItems = products.length || 1;

  return (
    <Card padding="lg">
      <CardHeading
        title={template.productAnalysisTitle}
        description={template.productAnalysisDescription}
        action={<Badge tone="navy">{specialization}</Badge>}
      />

      {products.length === 0 ? (
        <EmptyState
          icon={<Package size={22} />}
          title={`Belum ada ${template.productPluralLabel}`}
          description={`Tambahkan ${template.productPluralLabel} agar analisis ${specialization} dapat ditampilkan di dashboard.`}
          action={
            <Link to="/products">
              <Button size="sm" icon={<Package size={14} />} iconRight={<ArrowRight size={13} />}>
                Tambah {template.productLabel}
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-muted">
              <BarChart3 size={13} className="text-navy" />
              Sebaran {template.productPluralLabel} per kategori
            </div>
            <ul className="space-y-3.5">
              {stats.map((item) => {
                const percentage = Math.round((item.total / maxTotal) * 100);
                return (
                  <li key={item.id}>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                      <span className="font-semibold text-ink">{item.name}</span>
                      <span className="shrink-0 font-medium text-muted">
                        {item.total} {template.productPluralLabel} · {item.active} aktif
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-canvas">
                      <div
                        className="h-full rounded-full bg-navy transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
            {focusAttributes.length > 0 && (
              <p className="mt-4 rounded-xl border border-line bg-canvas/40 px-3.5 py-2.5 text-[11px] leading-relaxed text-muted">
                Atribut yang direkomendasikan untuk {template.productLabel.toLowerCase()}:{' '}
                <span className="font-semibold text-ink">
                  {focusAttributes.map((attribute) => attribute.name).join(', ')}
                </span>
                .
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-line bg-canvas/40 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Kategori terbesar</p>
              <p className="mt-1.5 truncate text-sm font-bold text-ink">{topCategory?.name ?? '-'}</p>
              <p className="mt-0.5 text-[11px] text-muted">
                {topCategory ? `${topCategory.total} ${template.productPluralLabel}` : 'Belum ada data'}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-canvas/40 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Kategori terpakai</p>
              <p className="mt-1.5 text-sm font-bold text-ink">
                {usedCategories.length} / {productCategories.length}
              </p>
              <p className="mt-0.5 text-[11px] text-muted">Kategori katalog aktif</p>
            </div>
            <div className="rounded-xl border border-line bg-canvas/40 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                {template.productLabel} aktif
              </p>
              <p className="mt-1.5 text-sm font-bold text-ink">
                {activeProducts} / {totalTargetItems}
              </p>
              <p className="mt-0.5 text-[11px] text-muted">Status di katalog</p>
            </div>
            <div className="rounded-xl border border-line bg-canvas/40 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Aktivitas terkait</p>
              <p className="mt-1.5 text-sm font-bold text-ink">{activities.length}</p>
              <p className="mt-0.5 text-[11px] text-muted">Tercatat di usaha</p>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
