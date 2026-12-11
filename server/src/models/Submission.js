import mongoose from 'mongoose';
import { VERDICTS } from '../config/constants.js';

const submissionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    problem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Problem',
      required: true,
      index: true
    },
    contest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contest',
      default: null,
      index: true
    },
    code: {
      type: String,
      required: true
    },
    language: {
      type: String,
      required: true,
      enum: ['cpp', 'python', 'java', 'javascript']
    },
    verdict: {
      type: String,
      enum: Object.values(VERDICTS),
      default: VERDICTS.PENDING,
      index: true
    },
    passedCases: {
      type: Number,
      default: 0
    },
    totalCases: {
      type: Number,
      default: 0
    },
    executionTime: {
      type: Number, // in ms
      default: 0
    },
    memory: {
      type: Number, // in KB
      default: 0
    },
    errorDetails: {
      type: String,
      default: ''
    },
    testCaseResults: [
      {
        testCaseIndex: Number,
        isSample: Boolean,
        passed: Boolean,
        executionTime: Number, // ms
        memory: Number, // KB
        verdict: String,
        input: String,
        expectedOutput: String,
        actualOutput: String,
        error: String
      }
    ],
    score: {
      type: Number,
      default: 0
    },
    sandboxReference: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

submissionSchema.index({ user: 1, problem: 1, createdAt: -1 });
submissionSchema.index({ contest: 1, createdAt: -1 });

const Submission = mongoose.model('Submission', submissionSchema);
export default Submission;
