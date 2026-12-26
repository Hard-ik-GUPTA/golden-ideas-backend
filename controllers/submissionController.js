const AppError = require('../errorHandler/AppError');
const catchAsync = require('../errorHandler/catchAsync');
const StudentTestSubmission = require('../models/StudentTestSubmission');
const QuizQuestion = require('../models/QuizQuestion');
const AssignmentQuestion = require('../models/AssignmentQuestion');

const createSubmission = catchAsync(async (req, res, next) => {
  const {
    studentName,
    phoneNumber,
    testType,
    answers,
    timeRemainingSeconds,
  } = req.body;

  if (!studentName?.trim() || !phoneNumber?.trim()) {
    return next(new AppError('Student name and phone number are required', 400));
  }

  if (!['quiz', 'assignment'].includes(testType)) {
    return next(new AppError('Test type must be quiz or assignment', 400));
  }

  if (!Array.isArray(answers)) {
    return next(new AppError('Invalid submission answers', 400));
  }

  const Model = testType === 'quiz' ? QuizQuestion : AssignmentQuestion;
  const questionIds = answers.map((answer) => Number(answer.questionId));
  const questions = await Model.find({ id: { $in: questionIds }, completed: true });

  const normalizedAnswers = answers.map((answer) => {
    const questionId = Number(answer.questionId);
    const question = questions.find((item) => item.id === questionId);
    if (!question) return null;

    const selectedAnswer = ['A', 'B', 'C', 'D'].includes(answer.selectedAnswer)
      ? answer.selectedAnswer
      : null;

    return {
      questionId,
      questionName: question.name || '',
      questionType: question.type,
      selectedAnswer,
      correctAnswer: question.answer,
      isCorrect: selectedAnswer === question.answer,
    };
  }).filter(Boolean);

  const correctAnswers = normalizedAnswers.filter((answer) => answer.isCorrect).length;
  const totalQuestions = normalizedAnswers.length;
  const maximumScore = totalQuestions * 4;

  const submission = await StudentTestSubmission.create({
    studentName: studentName.trim(),
    phoneNumber: phoneNumber.trim(),
    testType,
    score: correctAnswers * 4 - normalizedAnswers.filter((answer) => !answer.isCorrect && answer.selectedAnswer).length,
    maximumScore,
    correctAnswers,
    totalQuestions,
    answers: normalizedAnswers,
    timeRemainingSeconds: Number(timeRemainingSeconds) || 0,
  });

  res.status(201).json({ status: 'success', data: submission });
});

module.exports = { createSubmission };
