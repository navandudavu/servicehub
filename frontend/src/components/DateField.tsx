import { useEffect, useRef, useState } from 'react';
import { fmtDay, parseDay, fmtLocalInput, parseLocalInput } from '../utils/dates';

// Typed DD/MM/YYYY field (optionally with HH:mm) plus a calendar button. The value going in and out stays the
// same ISO-like string the old native inputs used ('YYYY-MM-DD' / 'YYYY-MM-DDTHH:mm'), so callers did not change.
interface Props {
  value: string;
  onChange: (v: string) => void;
  withTime?: boolean;
  min?: string;
  max?: string;
  style?: React.CSSProperties;
  className?: string;
}

function mask(raw: string, withTime: boolean): string {
  const digits = raw.replace(/\D/g, '').slice(0, withTime ? 12 : 8);
  let out = digits.slice(0, 2);
  if (digits.length > 2) out += '/' + digits.slice(2, 4);
  if (digits.length > 4) out += '/' + digits.slice(4, 8);
  if (withTime && digits.length > 8) out += ' ' + digits.slice(8, 10);
  if (withTime && digits.length > 10) out += ':' + digits.slice(10, 12);
  return out;
}

export default function DateField({ value, onChange, withTime = false, min, max, style, className = 'input' }: Props) {
  const toText = (v: string) => (withTime ? fmtLocalInput(v) : fmtDay(v));
  const parse = (t: string) => (withTime ? parseLocalInput(t) : parseDay(t));
  const [text, setText] = useState(toText(value));
  const picker = useRef<HTMLInputElement>(null);

  // follow outside changes (presets, "today", reset) without fighting the person's typing
  useEffect(() => {
    if (parse(text) !== value) setText(toText(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  function typed(raw: string) {
    const m = mask(raw, withTime);
    setText(m);
    if (m === '') onChange('');
    else {
      const v = parse(m);
      if (v) onChange(v);
    }
  }

  const invalid = text !== '' && !parse(text);
  const full = withTime ? 16 : 10;

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, position: 'relative', ...style }}>
      <input
        className={className}
        inputMode="numeric"
        placeholder={withTime ? 'DD/MM/YYYY HH:mm' : 'DD/MM/YYYY'}
        maxLength={full}
        value={text}
        onChange={(e) => typed(e.target.value)}
        onBlur={() => { if (invalid) setText(toText(value)); }}
        style={{ width: withTime ? 170 : 120, ...(invalid && text.length === full ? { borderColor: 'var(--danger)' } : {}) }}
      />
      <button
        type="button"
        className="btn-secondary btn-sm"
        aria-label="Kalendar"
        onClick={() => { try { picker.current?.showPicker(); } catch { picker.current?.focus(); } }}
      >📅</button>
      <input
        ref={picker}
        type={withTime ? 'datetime-local' : 'date'}
        tabIndex={-1}
        aria-hidden
        min={min}
        max={max}
        value={value}
        onChange={(e) => { if (e.target.value) { onChange(e.target.value); setText(toText(e.target.value)); } }}
        style={{ position: 'absolute', right: 0, bottom: 0, width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}
      />
    </span>
  );
}
