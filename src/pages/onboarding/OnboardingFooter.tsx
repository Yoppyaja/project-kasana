import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { Button } from '../../components/ui/Button';

interface OnboardingFooterProps {
  onPrevious?: () => void;
  previousDisabled?: boolean;
  onContinue: () => void;
  continueLabel?: string;
  continueDisabled?: boolean;
  loading?: boolean;
  incomplete?: boolean;
  note?: string;
}

export function OnboardingFooter({
  onPrevious,
  previousDisabled = false,
  onContinue,
  continueLabel = 'Continue',
  continueDisabled = false,
  loading = false,
  incomplete = false,
  note,
}: OnboardingFooterProps) {
  return (
    <div className="mt-7 border-t border-line pt-5">
      {incomplete && !continueDisabled && (
        <p className="mb-3 text-xs font-medium text-amber-700">
          Lengkapi pilihan wajib di atas sebelum melanjutkan ke tahap berikutnya.
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            icon={<ArrowLeft size={15} />}
            disabled={previousDisabled || loading}
            onClick={onPrevious}
          >
            Previous
          </Button>
          {note && <span className="hidden text-[11px] text-muted sm:inline">{note}</span>}
        </div>
        <Button
          onClick={onContinue}
          loading={loading}
          disabled={continueDisabled}
          iconRight={continueLabel === 'Selesaikan Setup' || continueLabel === 'Simpan Perubahan' ? <Check size={15} /> : <ArrowRight size={15} />}
        >
          {continueLabel}
        </Button>
      </div>
    </div>
  );
}
