import mongoose from 'mongoose';

const idTransform = {
  transform(_doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
};

const messageItemSchema = new mongoose.Schema(
  {
    sender: {
      type: String,
      enum: ['student', 'instructor'],
      required: true,
    },
    text: { type: String, required: true, trim: true },
    sentAt: { type: Date, default: Date.now },
  },
  { toJSON: idTransform }
);

const messageThreadSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    studentName: { type: String, required: true, trim: true },
    instructorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    courseTitle: { type: String, required: true, trim: true },
    unreadForInstructor: { type: Boolean, default: false },
    unreadForStudent: { type: Boolean, default: false },
    messages: { type: [messageItemSchema], default: [] },
  },
  {
    timestamps: true,
    toJSON: idTransform,
  }
);

const MessageThread = mongoose.model('MessageThread', messageThreadSchema);
export default MessageThread;