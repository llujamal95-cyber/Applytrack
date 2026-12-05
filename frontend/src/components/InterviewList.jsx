import { formatDisplayDate, formatDisplayTime, isSafeHttpUrl } from '../utils/dateFormat';

export function InterviewList({
  interviews = [],
  isLoading = false,
  error = '',
  hasApplications = false,
  onRetry,
  onScheduleFirst,
  onEdit,
  onDeleteRequest,
}) {
  if (isLoading) {
    return (
      <div className="state-box" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p>Loading scheduled interviews...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-box state-error" role="alert">
        <p>{error}</p>
        <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  if (interviews.length === 0) {
    return (
      <div className="state-box">
        <h3>No interviews scheduled yet</h3>
        <p>
          {hasApplications
            ? 'Schedule an interview for one of your applications to keep track of dates, links, and prep notes.'
            : 'Add a job application first, then schedule interviews linked to it.'}
        </p>
        {hasApplications && (
          <button type="button" className="btn btn-primary btn-sm" onClick={onScheduleFirst}>
            + Schedule your first interview
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="applications-table">
        <thead>
          <tr>
            <th>Company &amp; Role</th>
            <th>Date &amp; Time</th>
            <th>Mode</th>
            <th>Link / Location</th>
            <th>Notes</th>
            <th className="actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {interviews.map((interview) => {
            const company = interview.application?.companyName || 'Unknown company';
            const role = interview.application?.jobTitle || 'Role';
            const linkOrLocation = interview.meetingLinkOrLocation;

            return (
              <tr key={interview._id}>
                <td data-label="Company & Role">
                  <div className="cell-primary">{company}</div>
                  <div className="cell-secondary">{role}</div>
                </td>
                <td data-label="Date & Time">
                  <div className="cell-primary">
                    {formatDisplayDate(interview.interviewDate, { utc: true })}
                  </div>
                  <div className="cell-secondary">
                    {formatDisplayTime(interview.interviewTime)}
                  </div>
                </td>
                <td data-label="Mode">
                  <span className="mode-badge">{interview.interviewMode}</span>
                </td>
                <td data-label="Link / Location">
                  {linkOrLocation ? (
                    isSafeHttpUrl(linkOrLocation) ? (
                      <a
                        href={linkOrLocation}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="interview-link"
                      >
                        Open meeting link
                      </a>
                    ) : (
                      <span className="notes-preview">{linkOrLocation}</span>
                    )
                  ) : (
                    '—'
                  )}
                </td>
                <td data-label="Notes">
                  <span className="notes-preview" title={interview.notes || ''}>
                    {interview.notes ? interview.notes : '—'}
                  </span>
                </td>
                <td data-label="Actions" className="actions-cell">
                  <div className="row-actions">
                    <button
                      type="button"
                      className="btn btn-outline btn-xs"
                      onClick={() => onEdit(interview)}
                      aria-label={`Edit interview for ${company} ${role}`}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-xs"
                      onClick={() => onDeleteRequest(interview)}
                      aria-label={`Delete interview for ${company} ${role}`}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
