const mongoose = require('mongoose');

const quizSettingsSchema = new mongoose.Schema({
  durationSeconds: {
    type: Number,
    required: true,
    min: 60,
    max: 86400,
    default: 5400,
  },
}, { timestamps: true, collection: 'quizsettings' });

module.exports = mongoose.model('QuizSettings', quizSettingsSchema);
