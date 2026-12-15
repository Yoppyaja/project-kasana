interface OnboardingHeaderProps {
  stepNumber: number;
  title: string;
  description: string;
}

export function OnboardingHeader({ stepNumber, title, description }: OnboardingHeaderProps) {
  return (
    <div className="mb-6">
      <p className="mb-1.5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
        <span className="h-px w-4 bg-navy/30" />
        Langkah {stepNumber} dari 5
      </p>
      <h1 className="text-[26px] font-extrabold leading-tight tracking-[-0.03em] text-ink">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>
    </div>
  );
}
