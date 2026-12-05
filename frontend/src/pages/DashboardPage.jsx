import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  createApplication,
  createInterview,
  deleteApplication,
  deleteInterview,
  fetchApplications,
  fetchDashboardStats,
  fetchInterviews,
  updateApplication,
  updateInterview,
} from '../services/api';
import { APPLICATION_STATUSES } from '../constants/applicationOptions';
import { ApplicationForm } from '../components/ApplicationForm';
import { ApplicationList } from '../components/ApplicationList';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { InterviewForm } from '../components/InterviewForm';
import { InterviewList } from '../components/InterviewList';
import { StatCards } from '../components/StatCards';
import { UpcomingInterviewsCard } from '../components/UpcomingInterviewsCard';
import { formatDisplayDate, formatDisplayTime } from '../utils/dateFormat';

export function DashboardPage() {
  const { user, authSuccessMessage, clearAuthSuccessMessage } = useAuth();

  const [applications, setApplications] = useState([]);
  const [allApplications, setAllApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingApplication, setEditingApplication] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [stats, setStats] = useState(null);
  const [isStatsLoading, setIsStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState('');

  const [interviews, setInterviews] = useState([]);
  const [isInterviewsLoading, setIsInterviewsLoading] = useState(true);
  const [interviewsError, setInterviewsError] = useState('');

  const [upcomingInterviews, setUpcomingInterviews] = useState([]);
  const [isUpcomingLoading, setIsUpcomingLoading] = useState(true);
  const [upcomingError, setUpcomingError] = useState('');

  const [isInterviewFormOpen, setIsInterviewFormOpen] = useState(false);
  const [editingInterview, setEditingInterview] = useState(null);
  const [isSavingInterview, setIsSavingInterview] = useState(false);
  const [interviewFormError, setInterviewFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const [actionSuccess, setActionSuccess] = useState('');
  const [reloadTick, setReloadTick] = useState(0);
  const [statsReloadTick, setStatsReloadTick] = useState(0);
  const [interviewReloadTick, setInterviewReloadTick] = useState(0);

  // Debounce search input to avoid firing a request on every keystroke
  useEffect(() => {
    if (searchInput === debouncedSearch) {
      return undefined;
    }
    const timer = setTimeout(() => {
      setIsLoading(true);
      setDebouncedSearch(searchInput);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput, debouncedSearch]);

  // Fetch filtered/searched applications for the table
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const loadApplications = async () => {
      try {
        const data = await fetchApplications({
          search: debouncedSearch,
          status: statusFilter,
          signal: controller.signal,
        });
        if (active) {
          setApplications(data.applications || []);
          setLoadError('');
        }
      } catch (err) {
        if (err?.name === 'AbortError') {
          return;
        }
        if (active) {
          setLoadError(err.message || 'Unable to load applications.');
        }
      } finally {
        if (active && !controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadApplications();
    return () => {
      active = false;
      controller.abort();
    };
  }, [debouncedSearch, statusFilter, reloadTick]);

  // Fetch dashboard stats and complete application list (for interview scheduling dropdown)
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const loadStatsAndApps = async () => {
      try {
        const [statsData, allAppsData] = await Promise.all([
          fetchDashboardStats({ signal: controller.signal }),
          fetchApplications({ signal: controller.signal }),
        ]);
        if (active) {
          setStats(statsData.stats || null);
          setStatsError('');
          setAllApplications(allAppsData.applications || []);
        }
      } catch (err) {
        if (err?.name === 'AbortError') {
          return;
        }
        if (active) {
          setStatsError(err.message || 'Unable to load dashboard statistics.');
        }
      } finally {
        if (active && !controller.signal.aborted) {
          setIsStatsLoading(false);
        }
      }
    };

    loadStatsAndApps();
    return () => {
      active = false;
      controller.abort();
    };
  }, [statsReloadTick]);

  // Fetch scheduled and upcoming interviews
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const loadInterviews = async () => {
      try {
        const [allData, upcomingData] = await Promise.all([
          fetchInterviews({ upcoming: false, signal: controller.signal }),
          fetchInterviews({ upcoming: true, signal: controller.signal }),
        ]);
        if (active) {
          setInterviews(allData.interviews || []);
          setInterviewsError('');
          setUpcomingInterviews(upcomingData.interviews || []);
          setUpcomingError('');
        }
      } catch (err) {
        if (err?.name === 'AbortError') {
          return;
        }
        if (active) {
          const message = err.message || 'Unable to load interviews.';
          setInterviewsError(message);
          setUpcomingError(message);
        }
      } finally {
        if (active && !controller.signal.aborted) {
          setIsInterviewsLoading(false);
          setIsUpcomingLoading(false);
        }
      }
    };

    loadInterviews();
    return () => {
      active = false;
      controller.abort();
    };
  }, [interviewReloadTick]);

  const refreshStats = () => {
    setIsStatsLoading(true);
    setStatsError('');
    setStatsReloadTick((prev) => prev + 1);
  };

  const refreshList = () => {
    setIsLoading(true);
    setLoadError('');
    setReloadTick((prev) => prev + 1);
  };

  const refreshInterviews = () => {
    setIsInterviewsLoading(true);
    setIsUpcomingLoading(true);
    setInterviewsError('');
    setUpcomingError('');
    setInterviewReloadTick((prev) => prev + 1);
  };

  const refreshAll = () => {
    refreshList();
    refreshStats();
    refreshInterviews();
  };

  const openAddForm = () => {
    setEditingApplication(null);
    setFormError('');
    setIsFormOpen(true);
  };

  const openEditForm = (application) => {
    setEditingApplication(application);
    setFormError('');
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingApplication(null);
    setFormError('');
  };

  const handleFormSubmit = async (payload) => {
    setIsSaving(true);
    setFormError('');
    setActionSuccess('');

    try {
      if (editingApplication) {
        await updateApplication(editingApplication._id, payload);
        setActionSuccess('Application updated successfully.');
      } else {
        await createApplication(payload);
        setActionSuccess('Application added successfully.');
      }
      closeForm();
      refreshAll();
    } catch (err) {
      setFormError(err.message || 'Unable to save application.');
    } finally {
      setIsSaving(false);
    }
  };

  const openScheduleInterviewForm = () => {
    setEditingInterview(null);
    setInterviewFormError('');
    setIsInterviewFormOpen(true);
  };

  const openEditInterviewForm = (interview) => {
    setEditingInterview(interview);
    setInterviewFormError('');
    setIsInterviewFormOpen(true);
  };

  const closeInterviewForm = () => {
    setIsInterviewFormOpen(false);
    setEditingInterview(null);
    setInterviewFormError('');
  };

  const handleInterviewSubmit = async (payload) => {
    setIsSavingInterview(true);
    setInterviewFormError('');
    setActionSuccess('');

    try {
      if (editingInterview) {
        await updateInterview(editingInterview._id, payload);
        setActionSuccess('Interview updated successfully.');
      } else {
        await createInterview(payload);
        setActionSuccess('Interview scheduled successfully.');
      }
      closeInterviewForm();
      refreshInterviews();
    } catch (err) {
      setInterviewFormError(err.message || 'Unable to save interview.');
    } finally {
      setIsSavingInterview(false);
    }
  };

  const handleOpenDeleteApplication = (application) => {
    setDeleteTarget({ type: 'application', item: application });
    setDeleteError('');
  };

  const handleOpenDeleteInterview = (interview) => {
    setDeleteTarget({ type: 'interview', item: interview });
    setDeleteError('');
  };

  const handleCancelDelete = () => {
    if (isDeleting) {
      return;
    }
    setDeleteTarget(null);
    setDeleteError('');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) {
      return;
    }

    setIsDeleting(true);
    setDeleteError('');
    setActionSuccess('');

    try {
      if (deleteTarget.type === 'application') {
        await deleteApplication(deleteTarget.item._id);
        if (editingApplication?._id === deleteTarget.item._id) {
          closeForm();
        }
        if (
          editingInterview &&
          (editingInterview.application?._id || editingInterview.application) ===
            deleteTarget.item._id
        ) {
          closeInterviewForm();
        }
        setDeleteTarget(null);
        setActionSuccess('Application deleted successfully.');
        refreshAll();
      } else {
        await deleteInterview(deleteTarget.item._id);
        if (editingInterview?._id === deleteTarget.item._id) {
          closeInterviewForm();
        }
        setDeleteTarget(null);
        setActionSuccess('Interview deleted successfully.');
        refreshInterviews();
      }
    } catch (err) {
      setDeleteError(err.message || 'Unable to complete deletion.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('All');
  };

  const hasActiveFilters = Boolean(searchInput.trim()) || statusFilter !== 'All';

  const getDeleteModalProps = () => {
    if (!deleteTarget) {
      return { isOpen: false };
    }

    if (deleteTarget.type === 'application') {
      const app = deleteTarget.item;
      return {
        isOpen: true,
        title: 'Delete application?',
        confirmLabel: 'Delete application',
        description: (
          <p>
            Are you sure you want to delete your application for{' '}
            <strong>{app.jobTitle}</strong> at <strong>{app.companyName}</strong>? Any
            interviews linked to this application will also be removed.
          </p>
        ),
      };
    }

    const iv = deleteTarget.item;
    const company = iv.application?.companyName || 'this application';
    return {
      isOpen: true,
      title: 'Delete interview?',
      confirmLabel: 'Delete interview',
      description: (
        <p>
          Are you sure you want to delete the interview for <strong>{company}</strong> on{' '}
          <strong>
            {formatDisplayDate(iv.interviewDate, { utc: true })} at{' '}
            {formatDisplayTime(iv.interviewTime)}
          </strong>
          ? This action cannot be undone.
        </p>
      ),
    };
  };

  const modalProps = getDeleteModalProps();

  return (
    <main className="protected-page">
      <div className="container container-wide">
        {authSuccessMessage && (
          <div className="alert alert-success alert-dismissible" role="status">
            <span>{authSuccessMessage}</span>
            <button
              type="button"
              className="alert-close-btn"
              onClick={clearAuthSuccessMessage}
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
        )}

        {actionSuccess && (
          <div className="alert alert-success alert-dismissible" role="status">
            <span>{actionSuccess}</span>
            <button
              type="button"
              className="alert-close-btn"
              onClick={() => setActionSuccess('')}
              aria-label="Dismiss message"
            >
              ×
            </button>
          </div>
        )}

        <section className="workspace-header-card" aria-labelledby="dashboard-heading">
          <div>
            <h1 id="dashboard-heading">Job Applications</h1>
            <p className="welcome-subtitle">
              Signed in as <strong>{user?.name}</strong> ({user?.email}). Track your applications
              and upcoming interviews below.
            </p>
          </div>
          <div className="header-cta-group">
            {!isFormOpen && (
              <button type="button" className="btn btn-primary" onClick={openAddForm}>
                + Add Application
              </button>
            )}
            {!isInterviewFormOpen && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={openScheduleInterviewForm}
              >
                + Schedule Interview
              </button>
            )}
          </div>
        </section>

        <StatCards
          stats={stats}
          isLoading={isStatsLoading}
          error={statsError}
          onRetry={refreshStats}
        />

        <UpcomingInterviewsCard
          interviews={upcomingInterviews}
          isLoading={isUpcomingLoading}
          error={upcomingError}
          onRetry={refreshInterviews}
        />

        {isFormOpen && (
          <ApplicationForm
            key={editingApplication?._id || 'new'}
            initialData={editingApplication}
            onSubmit={handleFormSubmit}
            onCancel={closeForm}
            isSubmitting={isSaving}
            serverError={formError}
          />
        )}

        <section className="panel-card" aria-labelledby="applications-list-heading">
          <div className="toolbar">
            <div className="toolbar-title-group">
              <h2 id="applications-list-heading">Your Applications</h2>
              {!isLoading && !loadError && (
                <span className="count-pill">
                  {applications.length} {applications.length === 1 ? 'entry' : 'entries'}
                </span>
              )}
            </div>

            <div className="toolbar-controls">
              <div className="search-field">
                <label htmlFor="search-applications" className="sr-only">
                  Search by company or job title
                </label>
                <input
                  id="search-applications"
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search company or job title..."
                  className="form-input search-input"
                />
              </div>

              <div className="filter-field">
                <label htmlFor="filter-status" className="sr-only">
                  Filter by status
                </label>
                <select
                  id="filter-status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="form-input filter-select"
                >
                  <option value="All">All Statuses</option>
                  {APPLICATION_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleClearFilters}
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          <ApplicationList
            applications={applications}
            isLoading={isLoading}
            error={loadError}
            hasActiveFilters={hasActiveFilters}
            onRetry={refreshList}
            onClearFilters={handleClearFilters}
            onAddFirst={openAddForm}
            onEdit={openEditForm}
            onDeleteRequest={handleOpenDeleteApplication}
          />
        </section>

        {isInterviewFormOpen && (
          <InterviewForm
            key={editingInterview?._id || 'new-interview'}
            applications={allApplications}
            initialData={editingInterview}
            onSubmit={handleInterviewSubmit}
            onCancel={closeInterviewForm}
            isSubmitting={isSavingInterview}
            serverError={interviewFormError}
          />
        )}

        <section className="panel-card" aria-labelledby="interviews-list-heading">
          <div className="toolbar">
            <div className="toolbar-title-group">
              <h2 id="interviews-list-heading">Interview Schedule</h2>
              {!isInterviewsLoading && !interviewsError && (
                <span className="count-pill">
                  {interviews.length} {interviews.length === 1 ? 'interview' : 'interviews'}
                </span>
              )}
            </div>

            {!isInterviewFormOpen && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={openScheduleInterviewForm}
              >
                + Schedule Interview
              </button>
            )}
          </div>

          <InterviewList
            interviews={interviews}
            isLoading={isInterviewsLoading}
            error={interviewsError}
            hasApplications={allApplications.length > 0}
            onRetry={refreshInterviews}
            onScheduleFirst={openScheduleInterviewForm}
            onEdit={openEditInterviewForm}
            onDeleteRequest={handleOpenDeleteInterview}
          />
        </section>
      </div>

      <ConfirmDeleteModal
        isOpen={modalProps.isOpen}
        title={modalProps.title}
        description={modalProps.description}
        confirmLabel={modalProps.confirmLabel}
        isDeleting={isDeleting}
        error={deleteError}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </main>
  );
}
