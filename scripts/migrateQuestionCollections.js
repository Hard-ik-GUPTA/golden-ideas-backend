const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../atlas-credentials.env') });

const mongoose = require('mongoose');
const LegacyQuestion = require('../models/question');
const QuizQuestion = require('../models/QuizQuestion');
const AssignmentQuestion = require('../models/AssignmentQuestion');

const normalizeQuestion = (question) => ({
  id: question.id,
  type: question.type || (question.imageUrl ? 'image' : 'text'),
  name: question.name || '',
  imageUrl: question.imageUrl || '',
  options: question.options?.length === 4 ? question.options : ['A','B','C','D'].map((key) => ({ key, text: key, imageUrl: '' })),
  answer: question.answer,
  completed: question.completed !== false,
});

const migrate = async () => {
  await mongoose.connect(process.env.MONGODB_URI);

  const legacyQuestions = await LegacyQuestion.find();
  let quizCount = 0;
  let assignmentCount = 0;

  for (const legacy of legacyQuestions) {
    const data = normalizeQuestion(legacy);
    const Target = legacy.category === 'quiz' ? QuizQuestion : AssignmentQuestion;

    await Target.updateOne({ id: data.id }, { $set: data }, { upsert: true });
    if (Target === QuizQuestion) quizCount += 1;
    else assignmentCount += 1;
  }

  console.log(`Migrated ${quizCount} quiz questions and ${assignmentCount} assignment questions.`);
  await mongoose.disconnect();
};

migrate().catch(async (error) => {
  console.error('Question migration failed:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});
