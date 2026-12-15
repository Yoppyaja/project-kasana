import { Input, Select } from '../ui/Input';
import { Toggle } from '../ui/Toggle';
import type { AttributeDef, AttributeValue } from '../../types';

interface DynamicAttributeFieldProps {
  attribute: AttributeDef;
  value: AttributeValue | undefined;
  onChange: (value: AttributeValue) => void;
  error?: string;
}

export function DynamicAttributeField({ attribute, value, onChange, error }: DynamicAttributeFieldProps) {
  if (attribute.type === 'boolean') {
    const checked = Boolean(value);
    return (
      <div>
        <p className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-ink">
          {attribute.name}
          {attribute.required && <span className="text-red-500">*</span>}
        </p>
        <div className="flex h-[42px] items-center gap-2.5 rounded-xl border border-line bg-surface px-3.5">
          <Toggle checked={checked} onChange={(next) => onChange(next)} label={attribute.name} />
          <span className="text-xs font-medium text-muted">{checked ? 'Ya' : 'Tidak'}</span>
        </div>
        {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
      </div>
    );
  }

  if (attribute.type === 'dropdown') {
    return (
      <Select
        label={attribute.name}
        required={attribute.required}
        value={typeof value === 'string' ? value : ''}
        error={error}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">Pilih {attribute.name.toLowerCase()}</option>
        {attribute.options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </Select>
    );
  }

  const inputType = attribute.type === 'number' ? 'number' : attribute.type === 'date' ? 'date' : 'text';
  const inputValue = value === undefined || typeof value === 'boolean' ? '' : String(value);

  return (
    <Input
      label={attribute.name}
      required={attribute.required}
      type={inputType}
      value={inputValue}
      error={error}
      onChange={(event) => {
        const raw = event.target.value;
        if (attribute.type === 'number') onChange(raw === '' ? '' : Number(raw));
        else onChange(raw);
      }}
    />
  );
}

export function formatAttributeValue(attribute: AttributeDef | undefined, value: AttributeValue | undefined) {
  if (value === undefined || value === '') return '-';
  if (typeof value === 'boolean') return value ? 'Ya' : 'Tidak';
  if (attribute?.type === 'date' && typeof value === 'string') {
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
  }
  if (attribute?.type === 'number' && typeof value === 'number') {
    return new Intl.NumberFormat('id-ID').format(value);
  }
  return String(value);
}
