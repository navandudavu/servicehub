// One date format for the whole app: DD/MM/YYYY, 24h time, Belgrade time zone.
const TZ = 'Europe/Belgrade';
const fmtParts = new Intl.DateTimeFormat('en-GB', {
  timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

function parts(d: Date) {
  const o: Record<string, string> = {};
  for (const p of fmtParts.formatToParts(d)) o[p.type] = p.value;
  return o;
}

export function fmtDate(iso: string | Date | null | undefined): string {
  if (!iso) return '';
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  if (isNaN(d.getTime())) return '';
  const p = parts(d);
  return `${p.day}/${p.month}/${p.year}`;
}

export function fmtDateTime(iso: string | Date | null | undefined): string {
  if (!iso) return '';
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  if (isNaN(d.getTime())) return '';
  const p = parts(d);
  return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}`;
}

/** 'YYYY-MM-DD' (as stored in date state) -> 'DD/MM/YYYY'. */
export function fmtDay(day: string | null | undefined): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(day ?? '');
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
}

/** 'DD/MM/YYYY' -> 'YYYY-MM-DD', or '' when it is not a real calendar date. */
export function parseDay(text: string): string {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  if (!m) return '';
  const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return '';
  return `${m[3]}-${m[2]}-${m[1]}`;
}

/** 'YYYY-MM-DDTHH:mm' -> 'DD/MM/YYYY HH:mm' */
export function fmtLocalInput(v: string): string {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(v ?? '');
  return m ? `${fmtDay(m[1])} ${m[2]}` : '';
}

/** 'DD/MM/YYYY HH:mm' -> 'YYYY-MM-DDTHH:mm', or '' when invalid. */
export function parseLocalInput(text: string): string {
  const m = /^(\d{2}\/\d{2}\/\d{4}) (\d{2}):(\d{2})$/.exec(text.trim());
  if (!m) return '';
  const day = parseDay(m[1]);
  if (!day || Number(m[2]) > 23 || Number(m[3]) > 59) return '';
  return `${day}T${m[2]}:${m[3]}`;
}
