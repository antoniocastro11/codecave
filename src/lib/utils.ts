export const statusLabel = { 'In Progress': 'Em andamento', Completed: 'Concluída', Backlog: 'Backlog' } as const;
export const priorityLabel = { High: 'Alta', Medium: 'Média', Low: 'Baixa' } as const;

export const pl = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const readingTime = (body = '') => Math.max(1, Math.round(body.split(/\s+/).length / 200));

// dates in frontmatter are parsed as UTC midnight, so format in UTC
export const fmt = (d: Date, opts: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short' }) =>
  d.toLocaleDateString('pt-BR', { timeZone: 'UTC', ...opts }).replace('.', '');

export const dayKey = (d: Date) => d.toISOString().slice(0, 10);

export function relative(d: Date) {
  const days = Math.round((Date.parse(dayKey(new Date())) - Date.parse(dayKey(d))) / 864e5);
  return days <= 0 ? 'Hoje' : days === 1 ? 'Ontem' : fmt(d);
}

export const progress = (steps: { done: boolean }[] = []) => ({
  done: steps.filter((s) => s.done).length,
  total: steps.length,
});
