const AppError = require('../errorHandler/AppError');
const catchAsync = require('../errorHandler/catchAsync');
const Question = require('../models/question');

/**
 * Normalize question payload
 * @param {Object} body - The request body
 * @returns {Object} - Normalized question object
 */
const normalizeQuestion = (body) => {
  const question = {
    type: body.type,
    name: body.name,
    imageUrl: body.imageUrl,
    options: body.options,
    answer: body.answer,
    completed: body.completed,
    category: body.category,
  };

  return Object.fromEntries(
    Object.entries(question).filter(([, value]) => value !== undefined)
  );
};

/**
 * Normalize question for assignment clients
 * @param {Object} question - The question object from the database
 * @returns {Object} - Normalized question object for client
 */
const normalizeQuestionForClient = (question) => {
  const document = question.toObject ? question.toObject() : question;
  const type = document.type || (document.imageUrl ? 'image' : 'text');
  const options =
    Array.isArray(document.options) && document.options.length === 4
      ? document.options.map((option) =>
          typeof option === 'string'
            ? { key: option, text: option, imageUrl: '' }
            : { key: option.key, text: option.text || '', imageUrl: option.imageUrl || '' }
        )
      : ['A', 'B', 'C', 'D'].map((key) => ({ key, text: key, imageUrl: '' }));
  const category = document.category || 'assignment';

  return {
    ...document,
    type,
    options,
    category,
  };
};

/**
 * Validate question payload
 * @param {Object} body - The request body
 * @returns {String|null} - Error message if invalid, otherwise null
 */
const validateQuestionPayload = (body) => {
  const type = body.type || 'image';
  if (!['text', 'image'].includes(type)) return 'Question type must be text or image';

  if (type === 'text' && (!body.name || !body.name.trim())) {
    return 'Text questions require a question prompt';
  }

  if (type === 'image' && (!body.imageUrl || !/^https?:\/\//.test(body.imageUrl))) {
    return 'Image questions require a valid HTTP or HTTPS image URL';
  }

  if (!Array.isArray(body.options) || body.options.length !== 4) {
    return 'A question must contain exactly four options';
  }

  const keys = body.options.map((option) => option.key);
  if (new Set(keys).size !== 4 || keys.some((key) => !['A', 'B', 'C', 'D'].includes(key))) {
    return 'Options must use each key A, B, C, and D exactly once';
  }

  if (!['A', 'B', 'C', 'D'].includes(body.answer) || !keys.includes(body.answer)) {
    return 'Answer must match one of the question option keys';
  }

  if (type === 'text' && body.options.some((option) => !option.text?.trim())) {
    return 'Text questions require text for every option';
  }

  if (!['quiz', 'assignment'].includes(body.category || 'assignment')) {
    return 'Question category must be quiz or assignment';
  }

  return null;
};

/**
 * Get all questions
 * @route GET /api/questions
 */
const getAllQuestions = catchAsync(async (req, res) => {
  const category = req.query.category || 'assignment';
  if (!['quiz', 'assignment'].includes(category)) {
    return res.status(400).json({ status: 'fail', message: 'Invalid question category' });
  }

  const filter = category === 'assignment'
    ? { completed: true, $or: [{ category: 'assignment' }, { category: { $exists: false } }] }
    : { completed: true, category: 'quiz' };

  const questions = await Question.find(filter).sort({ id: 1 });

  res.status(200).json({
    status: 'success',
    results: questions.length,
    data: questions.map(normalizeQuestionForClient),
  });
});

/**
 * Create a new question
 * @route POST /api/questions
 */
const createQuestion = catchAsync(async (req, res, next) => {
  const validationError = validateQuestionPayload(req.body);
  if (validationError) return next(new AppError(validationError, 400));

  const questionId = Number(req.body.id);

  if (!Number.isInteger(questionId) || questionId < 1) {
    return next(new AppError('Question ID must be a positive integer', 400));
  }

  // Check if question with same ID already exists
  const existingQuestion = await Question.findOne({ id: questionId });

  if (existingQuestion) {
    return next(new AppError('Question with this ID already exists', 400));
  }

  const question = await Question.create({
    ...normalizeQuestion(req.body),
    id: questionId,
  });

  res.status(201).json({
    status: 'success',
    data: question,
  });
});

/**
 * Delete a question by ID
 * @route DELETE /api/questions/:id
 */
const deleteQuestion = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  // Convert id to number since schema expects Number
  const questionId = parseInt(id, 10);

  if (isNaN(questionId)) {
    return next(new AppError('Invalid question ID', 400));
  }

  const question = await Question.findOneAndDelete({ id: questionId });

  if (!question) {
    return next(new AppError('Question not found', 404));
  }

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

/**
 * Update a question by ID
 * @route PATCH /api/questions/:id
 */
const updateQuestion = catchAsync(async (req, res, next) => {
  const questionId = parseInt(req.params.id, 10);

  if (isNaN(questionId)) {
    return next(new AppError('Invalid question ID', 400));
  }

  const existingQuestion = await Question.findOne({ id: questionId });

  if (!existingQuestion) {
    return next(new AppError('Question not found', 404));
  }

  const current = existingQuestion.toObject();
  const currentOptions = Array.isArray(current.options) && current.options.length === 4
    ? current.options
    : ['A', 'B', 'C', 'D'].map((key) => ({ key, text: key, imageUrl: '' }));

  const payload = {
    type: req.body.type || current.type,
    name: req.body.name ?? current.name,
    imageUrl: req.body.imageUrl ?? current.imageUrl,
    options: req.body.options || currentOptions,
    answer: req.body.answer || current.answer,
    completed: req.body.completed ?? current.completed,
    category: req.body.category ?? current.category,
  };

  const validationError = validateQuestionPayload(payload);
  if (validationError) {
    return next(new AppError(validationError, 400));
  }

  const question = await Question.findOneAndUpdate(
    { id: questionId },
    normalizeQuestion(req.body),
    { new: true, runValidators: true }
  );

  if (!question) {
    return next(new AppError('Question not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: question,
  });
});

/**
 * Get admin questions
 * @route GET /api/admin/questions
 */
const getAdminQuestions = catchAsync(async (req, res) => {
  const questions = await Question.find().sort({ id: 1 });

  res.status(200).json({
    status: 'success',
    results: questions.length,
    data: questions.map(normalizeQuestionForClient),
  });
});

module.exports = {
  createQuestion,
  getAllQuestions,
  getAdminQuestions,
  deleteQuestion,
  updateQuestion,
};