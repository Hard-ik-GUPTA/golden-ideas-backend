const mongoose = require('mongoose');

const optionSchema = new mongoose.Schema({
  key: { type: String, enum: ['A', 'B', 'C', 'D'], required: true },
  text: { type: String, trim: true, maxlength: 500 },
  imageUrl: { type: String, trim: true },
}, { _id: false });

const quizQuestionSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true, min: 1 },
  type: { type: String, enum: ['text', 'image'], required: true },
  name: { type: String, trim: true, maxlength: 500 },
  imageUrl: { type: String, trim: true },
  imageData: { type: String, default: '', maxlength: 2800000 },
  imageContentType: { type: String, default: '' },
  imageName: { type: String, trim: true, maxlength: 255, default: '' },
  options: { type: [optionSchema], default: [] },
  answer: { type: String, enum: ['A', 'B', 'C', 'D'], required: true },
  completed: { type: Boolean, default: true },
}, { timestamps: true, collection: 'quizquestions' });

module.exports = mongoose.model('QuizQuestion', quizQuestionSchema);
