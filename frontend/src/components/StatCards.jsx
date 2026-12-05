const STAT_ITEMS = [
  { key: 'totalApplications', label: 'Total Applications', tone: 'total' },
  { key: 'applied', label: 'Applied', tone: 'applied' },
  { key: 'shortlisted', label: 'Shortlisted', tone: 'shortlisted' },
  { key: 'interview', label: 'Interviews', tone: 'interview' },
  { key: 'selected', label: 'Selected', tone: 'selected' },
  { key: 'rejected', label: 'Rejected', tone: 'rejected' },
];

export function StatCards({ stats, isLoading, error, onRetry }) {
  if (error) {
    return (
      <section className="stats-error-box" aria-label="Dashboard statistics error" role="alert">
        <span>{error}</span>
        <button type="button" className="btn btn-outline btn-xs" onClick={onRetry}>
          Retry
        </button>
      </section>
    );
  }

  return (
    <section className="stats-grid" aria-label="Application statistics">
      {STAT_ITEMS.map((item) => {
        const value = stats?.[item.key] ?? 0;

        return (
          <article key={item.key} className={`stat-card stat-${item.tone}`}>
            <span className="stat-label">{item.label}</span>
            {isLoading ? (
              <span className="stat-loading" aria-label={`Loading ${item.label}`}>
                ...
              </span>
            ) : (
              <strong className="stat-value">{value}</strong>
            )}
          </article>
        );
      })}
    </section>
  );
}
