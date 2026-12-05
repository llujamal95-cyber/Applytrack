export function StatusBadge({ status }) {
  const normalized = (status || 'Applied').toLowerCase();

  return <span className={`app-status-badge status-${normalized}`}>{status}</span>;
}
