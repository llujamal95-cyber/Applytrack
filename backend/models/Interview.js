import mongoose from 'mongoose';

export const INTERVIEW_MODES = ['Online', 'Phone', 'In-person'];

const interviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: [true, 'Application reference is required'],
      index: true,
    },
    interviewDate: {
      type: Date,
      required: [true, 'Interview date is required'],
    },
    interviewTime: {
      type: String,
      required: [true, 'Interview time is required'],
      trim: true,
      match: [
        /^([01]\d|2[0-3]):([0-5]\d)$/,
        'Interview time must be in HH:MM (24-hour) format',
      ],
    },
    interviewMode: {
      type: String,
      enum: {
        values: INTERVIEW_MODES,
        message: `Interview mode must be one of: ${INTERVIEW_MODES.join(', ')}`,
      },
      required: [true, 'Interview mode is required'],
      default: 'Online',
    },
    meetingLinkOrLocation: {
      type: String,
      trim: true,
      maxlength: [300, 'Meeting link or location cannot exceed 300 characters'],
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const Interview = mongoose.model('Interview', interviewSchema);

export default Interview;
