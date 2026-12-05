import { StatusBadge } from './StatusBadge';
import { formatDisplayDate } from '../utils/dateFormat';

export function ApplicationList({
  applications,
  isLoading,
  error,
  hasActiveFilters,
  onRetry,
  onClearFilters,
  onAddFirst,
  onEdit,
  onDeleteRequest,
}) {
  if (isLoading) {
    return (
      <div className="state-box" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p>Loading your applications...</p>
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

  if (applications.length === 0) {
    return (
      <div className="state-box">
        <h3>
          {hasActiveFilters ? 'No matching applications' : 'No applications tracked yet'}
        </h3>
        <p>
          {hasActiveFilters
            ? 'Try adjusting your search query or status filter.'
            : 'Add your first job or internship application to start tracking your progress.'}
        </p>
        {hasActiveFilters ? (
          <button type="button" className="btn btn-outline btn-sm" onClick={onClearFilters}>
            Clear filters
          </button>
        ) : (
          <button type="button" className="btn btn-primary btn-sm" onClick={onAddFirst}>
            + Add your first application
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
            <th>Company</th>
            <th>Role</th>
            <th>Type</th>
            <th>Applied Date</th>
            <th>Status</th>
            <th>Notes</th>
            <th className="actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {applications.map((application) => (
            <tr key={application._id}>
              <td data-label="Company">
                <div className="cell-primary">{application.companyName}</div>
                {application.location && (
                  <div className="cell-secondary">{application.location}</div>
                )}
              </td>
              <td data-label="Role">
                <div className="cell-primary">{application.jobTitle}</div>
              </td>
              <td data-label="Type">
                <span className="job-type-tag">{application.jobType}</span>
              </td>
              <td data-label="Applied Date">
                {formatDisplayDate(application.applicationDate, { utc: true })}
              </td>
              <td data-label="Status">
                <StatusBadge status={application.status} />
              </td>
              <td data-label="Notes">
                <span className="notes-preview" title={application.notes || ''}>
                  {application.notes ? application.notes : '—'}
                </span>
              </td>
              <td data-label="Actions" className="actions-cell">
                <div className="row-actions">
                  <button
                    type="button"
                    className="btn btn-outline btn-xs"
                    onClick={() => onEdit(application)}
                    aria-label={`Edit ${application.companyName} ${application.jobTitle}`}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-xs"
                    onClick={() => onDeleteRequest(application)}
                    aria-label={`Delete ${application.companyName} ${application.jobTitle}`}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
