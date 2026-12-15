import { Lightbulb, Sparkles, TriangleAlert, TrendingUp } from 'lucide-react';
import type { DashboardInsights as InsightsType } from '../../types';
import { Card, CardHeading } from '../ui/Card';

export function BusinessInsightsPanel({ insights }: { insights: InsightsType }) {
  return (
    <Card padding="lg" className="h-full">
      <CardHeading
        title="Business Insights"
        description="Ringkasan kondisi dan hal yang perlu menjadi perhatian."
      />

      <div className="rounded-xl border border-navy/10 bg-navy/[0.03] p-4">
        <div className="flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy text-white">
            <Sparkles size={15} />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Ringkasan kondisi usaha</p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-ink">{insights.summary}</p>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <div className="mb-2.5 flex items-center gap-2">
            <TriangleAlert size={15} className="text-amber-600" />
            <h4 className="text-xs font-bold text-ink">Perlu perhatian</h4>
          </div>
          <ul className="space-y-2.5">
            {insights.attention.map((item) => (
              <li key={item.title} className="rounded-xl border border-amber-200/70 bg-amber-50/50 p-3">
                <p className="text-xs font-semibold text-ink">{item.title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">{item.detail}</p>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="mb-2.5 flex items-center gap-2">
            <Lightbulb size={15} className="text-emerald-600" />
            <h4 className="text-xs font-bold text-ink">Peluang peningkatan</h4>
          </div>
          <ul className="space-y-2.5">
            {insights.opportunities.map((item) => (
              <li key={item.title} className="rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-3">
                <p className="flex items-start gap-1.5 text-xs font-semibold text-ink">
                  <TrendingUp size={13} className="mt-0.5 shrink-0 text-emerald-600" />
                  {item.title}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">{item.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
