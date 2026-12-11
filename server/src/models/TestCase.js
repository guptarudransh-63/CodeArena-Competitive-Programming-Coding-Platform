import mongoose from 'mongoose';

const testCaseSchema = new mongoose.Schema(
  {
    problem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Problem',
      required: true,
      index: true
    },
    input: {
      type: String,
      required: true
    },
    expectedOutput: {
      type: String,
      required: true
    },
    isHidden: {
      type: Boolean,
      default: true,
      index: true
    },
    isSample: {
      type: Boolean,
      default: false
    },
    weight: {
      type: Number,
      default: 1
    },
    order: {
      type: Number,
      default: 0
    },
    explanation: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

const TestCase = mongoose.model('TestCase', testCaseSchema);
export default TestCase;
