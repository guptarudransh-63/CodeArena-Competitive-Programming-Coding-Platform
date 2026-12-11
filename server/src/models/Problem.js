import mongoose from 'mongoose';

const problemSchema = new mongoose.Schema(
  {
    problemNumber: {
      type: Number,
      unique: true,
      index: true
    },
    title: {
      type: String,
      required: [true, 'Problem title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters']
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    description: {
      type: String,
      required: [true, 'Problem description is required']
    },
    inputFormat: {
      type: String,
      required: true
    },
    outputFormat: {
      type: String,
      required: true
    },
    constraints: {
      type: String,
      required: true
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      required: true,
      index: true
    },
    tags: [
      {
        type: String,
        trim: true,
        index: true
      }
    ],
    timeLimit: {
      type: Number, // in seconds
      default: 2.0
    },
    memoryLimit: {
      type: Number, // in MB
      default: 256
    },
    sampleTestCases: [
      {
        input: { type: String, required: true },
        output: { type: String, required: true },
        explanation: { type: String, default: '' }
      }
    ],
    starterCode: {
      cpp: { type: String, default: '' },
      python: { type: String, default: '' },
      java: { type: String, default: '' },
      javascript: { type: String, default: '' }
    },
    editorial: {
      type: String,
      default: ''
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    totalSubmissions: {
      type: Number,
      default: 0
    },
    totalAccepted: {
      type: Number,
      default: 0
    },
    acceptanceRate: {
      type: Number,
      default: 0
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Calculate acceptance rate
problemSchema.methods.updateStats = function (isAccepted) {
  this.totalSubmissions += 1;
  if (isAccepted) {
    this.totalAccepted += 1;
  }
  this.acceptanceRate = this.totalSubmissions > 0
    ? Number(((this.totalAccepted / this.totalSubmissions) * 100).toFixed(1))
    : 0;
  return this.save();
};

const Problem = mongoose.model('Problem', problemSchema);
export default Problem;
