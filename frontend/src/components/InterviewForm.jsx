import { useState } from 'react';
import { INTERVIEW_MODES } from '../constants/interviewOptions';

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

export function InterviewForm({
  applications = [],
  initialData = null,
  onSubmit,
  onCancel,
  isSubmitting = false,
  serverError = '',
}) {
  const isEditing = Boolean(initialData);
  const initialApplicationId =
    initialData?.application?._id || initialData?.application || applications[0]?._id || '';

  const [formData, setFormData] = useState(() => ({
    application: initialApplicationId,
    interviewDate: initialData
      ? formatDateInput(initialData.interviewDate)
      : new Date().toISOString().slice(0, 10),
    interviewTime: initialData?.interviewTime || '10:00',
    interviewMode: initialData?.interviewMode || 'Online',
    meetingLinkOrLocation: initialData?.meetingLinkOrLocation || '',
    notes: initialData?.notes || '',
  }));

  const [fieldErrors, setFieldErrors] = useState({});

  const validate = (values) => {
    const errors = {};

    if (!values.application) {
      errors.application = 'Please select an application.';
    }

    if (!values.interviewDate) {
      errors.interviewDate = 'Interview date is required.';
    }

    if (!values.interviewTime) {
      errors.interviewTime = 'Interview time is required.';
    }

    if (!INTERVIEW_MODES.includes(values.interviewMode)) {
      errors.interviewMode = 'Please select a valid interview mode.';
    }

    if (values.meetingLinkOrLocation.trim().length > 300) {
      errors.meetingLinkOrLocation = 'Meeting link or location cannot exceed 300 characters.';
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
      application: formData.application,
      interviewDate: formData.interviewDate,
      interviewTime: formData.interviewTime,
      interviewMode: formData.interviewMode,
      meetingLinkOrLocation: formData.meetingLinkOrLocation.trim(),
      notes: formData.notes.trim(),
    });
  };

  return (
    <section className="panel-card form-panel" aria-labelledby="interview-form-heading">
      <div className="panel-header">
        <div>
          <h2 id="interview-form-heading">
            {isEditing ? 'Edit Interview' : 'Schedule Interview'}
          </h2>
          <p className="panel-subtitle">
            {isEditing
              ? 'Update the date, time, mode, or notes for this interview.'
              : 'Link an interview slot to one of your tracked job applications.'}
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

      {applications.length === 0 ? (
        <div className="alert alert-warning" role="status">
          Add at least one job application before scheduling an interview.
        </div>
      ) : (
        <form className="application-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="interview-application" className="form-label">
                Application <span className="required-mark">*</span>
              </label>
              <select
                id="interview-application"
                name="application"
                value={formData.application}
                onChange={handleChange}
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.application)}
                aria-describedby={
                  fieldErrors.application ? 'interview-application-error' : undefined
                }
                className={`form-input ${fieldErrors.application ? 'input-error' : ''}`}
              >
                <option value="">Select an application...</option>
                {applications.map((app) => (
                  <option key={app._id} value={app._id}>
                    {app.companyName} — {app.jobTitle}
                  </option>
                ))}
              </select>
              {fieldErrors.application && (
                <p id="interview-application-error" className="field-error" role="alert">
                  {fieldErrors.application}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="interview-mode" className="form-label">
                Interview mode <span className="required-mark">*</span>
              </label>
              <select
                id="interview-mode"
                name="interviewMode"
                value={formData.interviewMode}
                onChange={handleChange}
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.interviewMode)}
                className={`form-input ${fieldErrors.interviewMode ? 'input-error' : ''}`}
              >
                {INTERVIEW_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="interview-date" className="form-label">
                Interview date <span className="required-mark">*</span>
              </label>
              <input
                id="interview-date"
                name="interviewDate"
                type="date"
                value={formData.interviewDate}
                onChange={handleChange}
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.interviewDate)}
                aria-describedby={fieldErrors.interviewDate ? 'interview-date-error' : undefined}
                className={`form-input ${fieldErrors.interviewDate ? 'input-error' : ''}`}
              />
              {fieldErrors.interviewDate && (
                <p id="interview-date-error" className="field-error" role="alert">
                  {fieldErrors.interviewDate}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="interview-time" className="form-label">
                Interview time <span className="required-mark">*</span>
              </label>
              <input
                id="interview-time"
                name="interviewTime"
                type="time"
                value={formData.interviewTime}
                onChange={handleChange}
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.interviewTime)}
                aria-describedby={fieldErrors.interviewTime ? 'interview-time-error' : undefined}
                className={`form-input ${fieldErrors.interviewTime ? 'input-error' : ''}`}
              />
              {fieldErrors.interviewTime && (
                <p id="interview-time-error" className="field-error" role="alert">
                  {fieldErrors.interviewTime}
                </p>
              )}
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="interview-location" className="form-label">
              Meeting link or location
            </label>
            <input
              id="interview-location"
              name="meetingLinkOrLocation"
              type="text"
              value={formData.meetingLinkOrLocation}
              onChange={handleChange}
              placeholder="e.g. https://meet.google.com/abc-defg-hij or Office Floor 3"
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.meetingLinkOrLocation)}
              aria-describedby={
                fieldErrors.meetingLinkOrLocation ? 'interview-location-error' : undefined
              }
              className={`form-input ${fieldErrors.meetingLinkOrLocation ? 'input-error' : ''}`}
            />
            {fieldErrors.meetingLinkOrLocation && (
              <p id="interview-location-error" className="field-error" role="alert">
                {fieldErrors.meetingLinkOrLocation}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="interview-notes" className="form-label">
              Notes
            </label>
            <textarea
              id="interview-notes"
              name="notes"
              rows={2}
              value={formData.notes}
              onChange={handleChange}
              placeholder="Interviewer names, topics to prepare, or round focus..."
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.notes)}
              aria-describedby={fieldErrors.notes ? 'interview-notes-error' : undefined}
              className={`form-input form-textarea ${fieldErrors.notes ? 'input-error' : ''}`}
            />
            {fieldErrors.notes && (
              <p id="interview-notes-error" className="field-error" role="alert">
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
                  : 'Scheduling...'
                : isEditing
                  ? 'Save changes'
                  : 'Schedule interview'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
