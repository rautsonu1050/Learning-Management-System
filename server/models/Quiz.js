import mongoose from 'mongoose';

const idTransform = {
  transform(_doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
};

const questionSchema = new mongoose.Schema(
  {
    prompt: { type: String, required: true, trim: true },
    options: {
      type: [String],
      validate: [(arr) => arr.length >= 2, 'At least two options are required'],
    },
    correctIndex: { type: Number, required: true, min: 0 },
    explanation: { type: String, default: '' },
  },
  { toJSON: idTransform }
);

const quizSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    instructorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: { type: String, required: true, trim: true },
    passingScore: { type: Number, default: 70, min: 1, max: 100 },
    timeLimitMinutes: { type: Number, default: 15, min: 1 },
    questions: { type: [questionSchema], default: [] },
  },
  {
    timestamps: true,
    toJSON: idTransform,
  }
);

const quizAttemptSchema = new mongoose.Schema(
  {
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    quizTitle: { type: String, required: true },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    studentName: { type: String, required: true },
    correctCount: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    percentage: { type: Number, required: true },
    passed: { type: Boolean, required: true },
    breakdown: { type: [mongoose.Schema.Types.Mixed], default: [] },
    submittedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    toJSON: idTransform,
  }
);

export const QuizAttempt = mongoose.model('QuizAttempt', quizAttemptSchema);
const Quiz = mongoose.model('Quiz', quizSchema);
export default Quiz;