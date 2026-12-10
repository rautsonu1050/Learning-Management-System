import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    courseTitle: { type: String, required: true, trim: true },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      default: null,
    },
    instructorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    studentName: {
      type: String,
      default: 'Unassigned (Published Prompt)',
      trim: true,
    },
    artifactName: { type: String, default: 'assignment-brief.pdf', trim: true },
    status: {
      type: String,
      enum: ['pending', 'approved'],
      default: 'pending',
    },
    score: { type: Number, default: null, min: 0, max: 100 },
    feedback: { type: String, default: '', trim: true },
    submittedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

const Assignment = mongoose.model('Assignment', assignmentSchema);
export default Assignment;