import mongoose from 'mongoose';

const idTransform = {
  transform(_doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
};

const lessonSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    duration: { type: String, default: '10:00' },
    videoUrl: { type: String, default: '' },
    resourceName: { type: String, default: '' },
    summary: { type: String, default: '' },
  },
  { toJSON: idTransform }
);

const moduleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    lessons: { type: [lessonSchema], default: [] },
  },
  { toJSON: idTransform }
);

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    price: { type: Number, default: 0, min: 0 },
    duration: { type: String, default: '4h 00m' },
    rating: { type: Number, default: 0 },
    reviewsCount: { type: Number, default: 0 },
    enrolledCount: { type: Number, default: 0 },
    completionRate: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
    },
    instructorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    instructorName: { type: String, required: true },
    thumbnail: { type: String, default: '' },
    description: { type: String, required: true, trim: true },
    modules: { type: [moduleSchema], default: [] },
  },
  {
    timestamps: true,
    toJSON: idTransform,
  }
);

const Course = mongoose.model('Course', courseSchema);
export default Course;