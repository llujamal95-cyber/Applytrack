import mongoose from 'mongoose';
import Application, { APPLICATION_STATUSES, JOB_TYPES } from '../models/Application.js';
import Interview from '../models/Interview.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Validates and normalizes incoming application fields.
 * Returns { data, errorMessage }.
 */
const parseApplicationInput = (body = {}, { isUpdate = false } = {}) => {
  const data = {};

  if (!isUpdate || 'companyName' in body) {
    if (typeof body.companyName !== 'string' || !body.companyName.trim()) {
      return { errorMessage: 'Company name is required.' };
    }
    if (body.companyName.trim().length > 120) {
      return { errorMessage: 'Company name cannot exceed 120 characters.' };
    }
    data.companyName = body.companyName.trim();
  }

  if (!isUpdate || 'jobTitle' in body) {
    if (typeof body.jobTitle !== 'string' || !body.jobTitle.trim()) {
      return { errorMessage: 'Job title is required.' };
    }
    if (body.jobTitle.trim().length > 120) {
      return { errorMessage: 'Job title cannot exceed 120 characters.' };
    }
    data.jobTitle = body.jobTitle.trim();
  }

  if ('jobType' in body) {
    if (typeof body.jobType !== 'string' || !JOB_TYPES.includes(body.jobType)) {
      return {
        errorMessage: `Job type must be one of: ${JOB_TYPES.join(', ')}.`,
      };
    }
    data.jobType = body.jobType;
  }

  if ('location' in body) {
    if (body.location !== null && typeof body.location !== 'string') {
      return { errorMessage: 'Location must be a string.' };
    }
    const trimmedLocation = (body.location || '').trim();
    if (trimmedLocation.length > 120) {
      return { errorMessage: 'Location cannot exceed 120 characters.' };
    }
    data.location = trimmedLocation;
  }

  if ('applicationDate' in body) {
    if (body.applicationDate === '' || body.applicationDate === null) {
      if (!isUpdate) {
        data.applicationDate = new Date();
      } else {
        data.applicationDate = null;
      }
    } else {
      const parsedDate = new Date(body.applicationDate);
      if (Number.isNaN(parsedDate.getTime())) {
        return { errorMessage: 'Please provide a valid application date.' };
      }
      data.applicationDate = parsedDate;
    }
  }

  if ('status' in body) {
    if (typeof body.status !== 'string' || !APPLICATION_STATUSES.includes(body.status)) {
      return {
        errorMessage: `Status must be one of: ${APPLICATION_STATUSES.join(', ')}.`,
      };
    }
    data.status = body.status;
  }

  if ('notes' in body) {
    if (body.notes !== null && typeof body.notes !== 'string') {
      return { errorMessage: 'Notes must be a string.' };
    }
    const trimmedNotes = (body.notes || '').trim();
    if (trimmedNotes.length > 2000) {
      return { errorMessage: 'Notes cannot exceed 2000 characters.' };
    }
    data.notes = trimmedNotes;
  }

  if (isUpdate && Object.keys(data).length === 0) {
    return { errorMessage: 'Please provide at least one valid field to update.' };
  }

  return { data };
};

/**
 * @desc    Create a new job/internship application
 * @route   POST /api/applications
 * @access  Private
 */
export const createApplication = async (req, res) => {
  try {
    const { data, errorMessage } = parseApplicationInput(req.body || {}, { isUpdate: false });
    if (errorMessage) {
      return res.status(400).json({ message: errorMessage });
    }

    const application = await Application.create({
      ...data,
      user: req.userId,
    });

    return res.status(201).json({
      message: 'Application created successfully',
      application,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstError = Object.values(error.errors)[0]?.message || 'Invalid application data.';
      return res.status(400).json({ message: firstError });
    }

    console.error('Create application error:', error.message);
    return res.status(500).json({ message: 'Server error while creating application.' });
  }
};

/**
 * @desc    Get all applications belonging to the authenticated user
 * @route   GET /api/applications
 * @access  Private
 */
export const getApplications = async (req, res) => {
  try {
    const { search = '', status = '' } = req.query;
    const filter = { user: req.userId };

    if (typeof status === 'string' && status.trim() && status !== 'All') {
      if (!APPLICATION_STATUSES.includes(status.trim())) {
        return res.status(400).json({
          message: `Invalid status filter. Allowed values: ${APPLICATION_STATUSES.join(', ')}.`,
        });
      }
      filter.status = status.trim();
    }

    if (typeof search === 'string' && search.trim()) {
      const safePattern = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ companyName: safePattern }, { jobTitle: safePattern }];
    }

    const applications = await Application.find(filter).sort({
      applicationDate: -1,
      createdAt: -1,
    });

    return res.status(200).json({
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error('Get applications error:', error.message);
    return res.status(500).json({ message: 'Server error while fetching applications.' });
  }
};

/**
 * @desc    Get a single application owned by the authenticated user
 * @route   GET /api/applications/:id
 * @access  Private
 */
export const getApplicationById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid application ID format.' });
    }

    const application = await Application.findOne({ _id: id, user: req.userId });
    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    await Interview.deleteMany({
      application: application._id,
      user: req.userId,
    });

    return res.status(200).json({ application });
  } catch (error) {
    console.error('Get application error:', error.message);
    return res.status(500).json({ message: 'Server error while fetching application.' });
  }
};

/**
 * @desc    Update an application owned by the authenticated user
 * @route   PUT /api/applications/:id
 * @access  Private
 */
export const updateApplication = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid application ID format.' });
    }

    const { data, errorMessage } = parseApplicationInput(req.body || {}, { isUpdate: true });
    if (errorMessage) {
      return res.status(400).json({ message: errorMessage });
    }

    const application = await Application.findOneAndUpdate(
      { _id: id, user: req.userId },
      data,
      { returnDocument: 'after', runValidators: true }
    );

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    await Interview.deleteMany({
      application: application._id,
      user: req.userId,
    });

    return res.status(200).json({
      message: 'Application updated successfully',
      application,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstError = Object.values(error.errors)[0]?.message || 'Invalid application update data.';
      return res.status(400).json({ message: firstError });
    }

    console.error('Update application error:', error.message);
    return res.status(500).json({ message: 'Server error while updating application.' });
  }
};

/**
 * @desc    Delete an application owned by the authenticated user
 * @route   DELETE /api/applications/:id
 * @access  Private
 */
export const deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid application ID format.' });
    }

    const application = await Application.findOneAndDelete({
      _id: id,
      user: req.userId,
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    await Interview.deleteMany({
      application: application._id,
      user: req.userId,
    });

    return res.status(200).json({
      message: 'Application deleted successfully',
      id: application._id,
    });
  } catch (error) {
    console.error('Delete application error:', error.message);
    return res.status(500).json({ message: 'Server error while deleting application.' });
  }
};
