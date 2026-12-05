import { formatDisplayDate, formatDisplayTime, isSafeHttpUrl } from '../utils/dateFormat';

export function UpcomingInterviewsCard({
  interviews = [],
  isLoading = false,
  error = '',
  onRetry,
}) {
  return (
    <section className="panel-card" aria-labelledby="upcoming-interviews-heading">
      <div className="toolbar upcoming-toolbar">
        <div className="toolbar-title-group">
          <h2 id="upcoming-interviews-heading">Upcoming Interviews</h2>
          {!isLoading && !error && (
            <span className="count-pill">
              {interviews.length} {interviews.length === 1 ? 'upcoming' : 'upcoming'}
            </span>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="state-box state-box-compact" role="status" aria-live="polite">
          <p>Loading upcoming interviews...</p>
        </div>
      ) : error ? (
        <div className="state-box state-box-compact state-error" role="alert">
          <p>{error}</p>
          <button type="button" className="btn btn-outline btn-xs" onClick={onRetry}>
            Retry
          </button>
        </div>
      ) : interviews.length === 0 ? (
        <div className="state-box state-box-compact">
          <p>No upcoming interviews scheduled.</p>
        </div>
      ) : (
        <ul className="upcoming-list">
          {interviews.map((interview) => {
            const company = interview.application?.companyName || 'Unknown company';
            const role = interview.application?.jobTitle || 'Role';
            const locationOrLink = interview.meetingLinkOrLocation;

            return (
              <li key={interview._id} className="upcoming-item">
                <div className="upcoming-item-main">
                  <div className="upcoming-title">
                    <strong>{company}</strong> — {role}
                  </div>
                  <div className="upcoming-meta">
                    <span>
                      {formatDisplayDate(interview.interviewDate, { utc: true })} at{' '}
                      {formatDisplayTime(interview.interviewTime)}
                    </span>
                    <span className="mode-badge">{interview.interviewMode}</span>
                  </div>
                </div>
                {locationOrLink && (
                  <div className="upcoming-link">
                    {isSafeHttpUrl(locationOrLink) ? (
                      <a
                        href={locationOrLink}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Join / Link
                      </a>
                    ) : (
                      <span className="cell-secondary">{locationOrLink}</span>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
