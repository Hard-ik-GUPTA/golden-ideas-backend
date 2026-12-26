const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  questionId: { type: Number, required: true },
  questionName: { type: String, default: '' },
  questionType: { type: String, enum: ['text', 'image'], default: 'text' },
  selectedAnswer: { type: String, enum: ['A', 'B', 'C', 'D', null], default: null },
  correctAnswer: { type: String, enum: ['A', 'B', 'C', 'D'], required: true },
  isCorrect: { type: Boolean, required: true },
}, { _id: false });

const studentTestSubmissionSchema = new mongoose.Schema({
  studentName: { type: String, required: true, trim: true, maxlength: 100 },
  phoneNumber: { type: String, required: true, trim: true, maxlength: 20 },
  testType: { type: String, enum: ['quiz', 'assignment'], required: true },
  score: { type: Number, required: true, min: 0 },
  maximumScore: { type: Number, required: true, min: 0 },
  correctAnswers: { type: Number, required: true, min: 0 },
  totalQuestions: { type: Number, required: true, min: 0 },
  answers: { type: [answerSchema], default: [] },
  submittedAt: { type: Date, default: Date.now },
  timeRemainingSeconds: { type: Number, default: 0, min: 0 },
}, { timestamps: true, collection: 'studenttestsubmission' });

module.exports = mongoose.model('StudentTestSubmission', studentTestSubmissionSchema);
