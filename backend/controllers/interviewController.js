import mongoose from 'mongoose';
import Application from '../models/Application.js';
import Interview, { INTERVIEW_MODES } from '../models/Interview.js';

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const APPLICATION_POPULATE_FIELDS = 'companyName jobTitle jobType status location';

/**
 * Parses a date string strictly into a UTC Date.
 * Rejects impossible calendar dates (such as 2026-02-30) and malformed strings.
 */
const parseValidDate = (value) => {
  if (typeof value !== 'string' || !value.trim()) {
    return null;
  }

  const trimmed = value.trim();
  if (DATE_ONLY_REGEX.test(trimmed)) {
    const parsed = new Date(`${trimmed}T00:00:00.000Z`);
    if (Number.isNaN(parsed.getTime()) || !parsed.toISOString().startsWith(trimmed)) {
      return null;
    }
    return parsed;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed;
};

/**
 * Validates and normalizes interview fields for create or update.
 */
const parseInterviewInput = (body = {}, { isUpdate = false } = {}) => {
  const data = {};

  if (!isUpdate || 'application' in body) {
    const appId = body.application;
    if (typeof appId !== 'string' || !mongoose.Types.ObjectId.isValid(appId)) {
      return { errorMessage: 'Please select a valid application.' };
    }
    data.application = appId;
  }

  if (!isUpdate || 'interviewDate' in body) {
    const parsedDate = parseValidDate(body.interviewDate);
    if (!parsedDate) {
      return { errorMessage: 'Please provide a valid interview date (YYYY-MM-DD).' };
    }
    data.interviewDate = parsedDate;
  }

  if (!isUpdate || 'interviewTime' in body) {
    if (typeof body.interviewTime !== 'string' || !TIME_REGEX.test(body.interviewTime.trim())) {
      return { errorMessage: 'Interview time is required in HH:MM (24-hour) format.' };
    }
    data.interviewTime = body.interviewTime.trim();
  }

  if (!isUpdate || 'interviewMode' in body) {
    if (
      typeof body.interviewMode !== 'string' ||
      !INTERVIEW_MODES.includes(body.interviewMode)
    ) {
      return {
        errorMessage: `Interview mode must be one of: ${INTERVIEW_MODES.join(', ')}.`,
      };
    }
    data.interviewMode = body.interviewMode;
  }

  if ('meetingLinkOrLocation' in body) {
    if (body.meetingLinkOrLocation !== null && typeof body.meetingLinkOrLocation !== 'string') {
      return { errorMessage: 'Meeting link or location must be a string.' };
    }
    const trimmed = (body.meetingLinkOrLocation || '').trim();
    if (trimmed.length > 300) {
      return { errorMessage: 'Meeting link or location cannot exceed 300 characters.' };
    }
    data.meetingLinkOrLocation = trimmed;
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
 * @desc    Schedule a new interview for an application owned by the authenticated user
 * @route   POST /api/interviews
 * @access  Private
 */
export const createInterview = async (req, res) => {
  try {
    const { data, errorMessage } = parseInterviewInput(req.body || {}, { isUpdate: false });
    if (errorMessage) {
      return res.status(400).json({ message: errorMessage });
    }

    // Verify the referenced application exists and belongs to the logged-in user
    const ownedApplication = await Application.findOne({
      _id: data.application,
      user: req.userId,
    });

    if (!ownedApplication) {
      return res.status(404).json({
        message: 'Referenced application not found.',
      });
    }

    const interview = await Interview.create({
      ...data,
      user: req.userId,
    });

    await interview.populate('application', APPLICATION_POPULATE_FIELDS);

    return res.status(201).json({
      message: 'Interview scheduled successfully',
      interview,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstError = Object.values(error.errors)[0]?.message || 'Invalid interview data.';
      return res.status(400).json({ message: firstError });
    }

    console.error('Create interview error:', error.message);
    return res.status(500).json({ message: 'Server error while scheduling interview.' });
  }
};

/**
 * @desc    Get scheduled (or upcoming) interviews for the authenticated user in chronological order
 * @route   GET /api/interviews
 * @access  Private
 */
export const getInterviews = async (req, res) => {
  try {
    const filter = { user: req.userId };

    if (req.query.upcoming === 'true') {
      const todayIso = new Date().toISOString().slice(0, 10);
      const todayStartUtc = new Date(`${todayIso}T00:00:00.000Z`);
      filter.interviewDate = { $gte: todayStartUtc };
    }

    const interviews = await Interview.find(filter)
      .populate('application', APPLICATION_POPULATE_FIELDS)
      .sort({ interviewDate: 1, interviewTime: 1, createdAt: 1 });

    return res.status(200).json({
      count: interviews.length,
      interviews,
    });
  } catch (error) {
    console.error('Get interviews error:', error.message);
    return res.status(500).json({ message: 'Server error while fetching interviews.' });
  }
};

/**
 * @desc    Get a single interview owned by the authenticated user
 * @route   GET /api/interviews/:id
 * @access  Private
 */
export const getInterviewById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid interview ID format.' });
    }

    const interview = await Interview.findOne({ _id: id, user: req.userId }).populate(
      'application',
      APPLICATION_POPULATE_FIELDS
    );

    if (!interview) {
      return res.status(404).json({ message: 'Interview not found.' });
    }

    return res.status(200).json({ interview });
  } catch (error) {
    console.error('Get interview error:', error.message);
    return res.status(500).json({ message: 'Server error while fetching interview.' });
  }
};

/**
 * @desc    Update an interview owned by the authenticated user
 * @route   PUT /api/interviews/:id
 * @access  Private
 */
export const updateInterview = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid interview ID format.' });
    }

    const { data, errorMessage } = parseInterviewInput(req.body || {}, { isUpdate: true });
    if (errorMessage) {
      return res.status(400).json({ message: errorMessage });
    }

    // If changing the referenced application, verify ownership of the target application
    if (data.application) {
      const ownedApplication = await Application.findOne({
        _id: data.application,
        user: req.userId,
      });

      if (!ownedApplication) {
        return res.status(404).json({
          message: 'Referenced application not found.',
        });
      }
    }

    const interview = await Interview.findOneAndUpdate(
      { _id: id, user: req.userId },
      data,
      { returnDocument: 'after', runValidators: true }
    ).populate('application', APPLICATION_POPULATE_FIELDS);

    if (!interview) {
      return res.status(404).json({ message: 'Interview not found.' });
    }

    return res.status(200).json({
      message: 'Interview updated successfully',
      interview,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstError = Object.values(error.errors)[0]?.message || 'Invalid interview update data.';
      return res.status(400).json({ message: firstError });
    }

    console.error('Update interview error:', error.message);
    return res.status(500).json({ message: 'Server error while updating interview.' });
  }
};

/**
 * @desc    Delete an interview owned by the authenticated user
 * @route   DELETE /api/interviews/:id
 * @access  Private
 */
export const deleteInterview = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid interview ID format.' });
    }

    const interview = await Interview.findOneAndDelete({
      _id: id,
      user: req.userId,
    });

    if (!interview) {
      return res.status(404).json({ message: 'Interview not found.' });
    }

    return res.status(200).json({
      message: 'Interview deleted successfully',
      id: interview._id,
    });
  } catch (error) {
    console.error('Delete interview error:', error.message);
    return res.status(500).json({ message: 'Server error while deleting interview.' });
  }
};
