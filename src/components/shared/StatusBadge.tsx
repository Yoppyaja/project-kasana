import { Badge } from '../ui/Badge';
import type { ActivityStatus, Priority, ProductStatus, RecommendationStatus } from '../../types';

export function ActivityStatusBadge({ status }: { status: ActivityStatus }) {
  if (status === 'selesai') return <Badge tone="success" dot>Selesai</Badge>;
  if (status === 'berjalan') return <Badge tone="info" dot>Berjalan</Badge>;
  return <Badge tone="warning" dot>Tertunda</Badge>;
}

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  return status === 'aktif' ? <Badge tone="success" dot>Aktif</Badge> : <Badge tone="neutral" dot>Nonaktif</Badge>;
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  if (priority === 'tinggi') return <Badge tone="danger">Prioritas tinggi</Badge>;
  if (priority === 'sedang') return <Badge tone="warning">Prioritas sedang</Badge>;
  return <Badge tone="neutral">Prioritas rendah</Badge>;
}

export function RecommendationStatusBadge({ status }: { status: RecommendationStatus }) {
  if (status === 'diterapkan') return <Badge tone="success" dot>Diterapkan</Badge>;
  if (status === 'ditunda') return <Badge tone="warning" dot>Ditunda</Badge>;
  return <Badge tone="navy" dot>Baru</Badge>;
}
