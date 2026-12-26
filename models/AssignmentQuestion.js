const mongoose = require('mongoose');

const optionSchema = new mongoose.Schema({
  key: { type: String, enum: ['A', 'B', 'C', 'D'], required: true },
  text: { type: String, trim: true, maxlength: 500 },
  imageUrl: { type: String, trim: true },
}, { _id: false });

const assignmentQuestionSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true, min: 1 },
  type: { type: String, enum: ['text', 'image'], required: true },
  name: { type: String, trim: true, maxlength: 500 },
  imageUrl: { type: String, trim: true },
  options: { type: [optionSchema], default: [] },
  answer: { type: String, enum: ['A', 'B', 'C', 'D'], required: true },
  completed: { type: Boolean, default: true },
  imageData: { type: String, default: '', maxlength: 2800000 },
  imageContentType: { type: String, default: '' },
  imageName: { type: String, trim: true, maxlength: 255, default: '' },
  durationSeconds: { type: Number, required: true, min: 10, max: 86400, default: 300 },
}, { timestamps: true, collection: 'assignmentquestions' });

module.exports = mongoose.model('AssignmentQuestion', assignmentQuestionSchema);
