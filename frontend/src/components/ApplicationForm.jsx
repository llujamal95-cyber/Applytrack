import { useState } from 'react';
import { APPLICATION_STATUSES, JOB_TYPES } from '../constants/applicationOptions';

const formatDateInput = (dateValue) => {
  if (!dateValue) {
    return '';
  }
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }
  return parsed.toISOString().slice(0, 10);
};

export function ApplicationForm({
  initialData = null,
  onSubmit,
  onCancel,
  isSubmitting = false,
  serverError = '',
}) {
  const isEditing = Boolean(initialData);

  const [formData, setFormData] = useState(() => ({
    companyName: initialData?.companyName || '',
    jobTitle: initialData?.jobTitle || '',
    jobType: initialData?.jobType || 'Internship',
    location: initialData?.location || '',
    applicationDate: initialData
      ? formatDateInput(initialData.applicationDate)
      : new Date().toISOString().slice(0, 10),
    status: initialData?.status || 'Applied',
    notes: initialData?.notes || '',
  }));

  const [fieldErrors, setFieldErrors] = useState({});

  const validate = (values) => {
    const errors = {};
    if (!values.companyName.trim()) {
      errors.companyName = 'Company name is required.';
    } else if (values.companyName.trim().length > 120) {
      errors.companyName = 'Company name cannot exceed 120 characters.';
    }

    if (!values.jobTitle.trim()) {
      errors.jobTitle = 'Job title is required.';
    } else if (values.jobTitle.trim().length > 120) {
      errors.jobTitle = 'Job title cannot exceed 120 characters.';
    }

    if (values.location.trim().length > 120) {
      errors.location = 'Location cannot exceed 120 characters.';
    }

    if (values.notes.trim().length > 2000) {
      errors.notes = 'Notes cannot exceed 2000 characters.';
    }

    return errors;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const errors = validate(formData);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    await onSubmit({
      companyName: formData.companyName.trim(),
      jobTitle: formData.jobTitle.trim(),
      jobType: formData.jobType,
      location: formData.location.trim(),
      applicationDate: formData.applicationDate || null,
      status: formData.status,
      notes: formData.notes.trim(),
    });
  };

  return (
    <section className="panel-card form-panel" aria-labelledby="app-form-heading">
      <div className="panel-header">
        <div>
          <h2 id="app-form-heading">
            {isEditing ? 'Edit Application' : 'Add Job Application'}
          </h2>
          <p className="panel-subtitle">
            {isEditing
              ? 'Update the details for this job or internship application.'
              : 'Record a new application to track its progress.'}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </button>
      </div>

      {serverError && (
        <div className="alert alert-error" role="alert">
          {serverError}
        </div>
      )}

      <form className="application-form" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="app-companyName" className="form-label">
              Company name <span className="required-mark">*</span>
            </label>
            <input
              id="app-companyName"
              name="companyName"
              type="text"
              value={formData.companyName}
              onChange={handleChange}
              placeholder="e.g. Acme Tech"
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.companyName)}
              aria-describedby={fieldErrors.companyName ? 'app-companyName-error' : undefined}
              className={`form-input ${fieldErrors.companyName ? 'input-error' : ''}`}
            />
            {fieldErrors.companyName && (
              <p id="app-companyName-error" className="field-error" role="alert">
                {fieldErrors.companyName}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="app-jobTitle" className="form-label">
              Job title <span className="required-mark">*</span>
            </label>
            <input
              id="app-jobTitle"
              name="jobTitle"
              type="text"
              value={formData.jobTitle}
              onChange={handleChange}
              placeholder="e.g. Software Developer Intern"
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.jobTitle)}
              aria-describedby={fieldErrors.jobTitle ? 'app-jobTitle-error' : undefined}
              className={`form-input ${fieldErrors.jobTitle ? 'input-error' : ''}`}
            />
            {fieldErrors.jobTitle && (
              <p id="app-jobTitle-error" className="field-error" role="alert">
                {fieldErrors.jobTitle}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="app-jobType" className="form-label">
              Job type
            </label>
            <select
              id="app-jobType"
              name="jobType"
              value={formData.jobType}
              onChange={handleChange}
              disabled={isSubmitting}
              className="form-input"
            >
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="app-status" className="form-label">
              Status
            </label>
            <select
              id="app-status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              disabled={isSubmitting}
              className="form-input"
            >
              {APPLICATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="app-location" className="form-label">
              Location
            </label>
            <input
              id="app-location"
              name="location"
              type="text"
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g. Remote or Bengaluru"
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.location)}
              aria-describedby={fieldErrors.location ? 'app-location-error' : undefined}
              className={`form-input ${fieldErrors.location ? 'input-error' : ''}`}
            />
            {fieldErrors.location && (
              <p id="app-location-error" className="field-error" role="alert">
                {fieldErrors.location}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="app-applicationDate" className="form-label">
              Application date
            </label>
            <input
              id="app-applicationDate"
              name="applicationDate"
              type="date"
              value={formData.applicationDate}
              onChange={handleChange}
              disabled={isSubmitting}
              className="form-input"
            />
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="app-notes" className="form-label">
            Notes
          </label>
          <textarea
            id="app-notes"
            name="notes"
            rows={3}
            value={formData.notes}
            onChange={handleChange}
            placeholder="Referral details, recruiter contact, key skills, or follow-up reminders..."
            disabled={isSubmitting}
            aria-invalid={Boolean(fieldErrors.notes)}
            aria-describedby={fieldErrors.notes ? 'app-notes-error' : undefined}
            className={`form-input form-textarea ${fieldErrors.notes ? 'input-error' : ''}`}
          />
          {fieldErrors.notes && (
            <p id="app-notes-error" className="field-error" role="alert">
              {fieldErrors.notes}
            </p>
          )}
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting
              ? isEditing
                ? 'Saving changes...'
                : 'Adding application...'
              : isEditing
                ? 'Save changes'
                : 'Save application'}
          </button>
        </div>
      </form>
    </section>
  );
}
