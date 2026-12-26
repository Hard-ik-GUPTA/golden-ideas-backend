const AppError = require('../errorHandler/AppError');
const catchAsync = require('../errorHandler/catchAsync');
const QuizQuestion = require('../models/QuizQuestion');
const AssignmentQuestion = require('../models/AssignmentQuestion');

const normalizeAndValidateQuestion = (body) => {
  const type = body.type;
  if (!['text', 'image'].includes(type)) throw new AppError('Question type must be text or image', 400);

  if (type === 'text' && (!body.name || !body.name.trim())) {
    throw new AppError('Text questions require a question prompt', 400);
  }

  if (type === 'image' && !body.imageData && !body.imageUrl) {
    throw new AppError('Image question requires an uploaded image', 400);
  }

  if (body.imageData) {
    if (!body.imageContentType?.startsWith('image/')) {
      throw new AppError('Uploaded image has an invalid content type', 400);
    }
    if (body.imageData.length > 2800000) {
      throw new AppError('Uploaded image is too large', 400);
    }
  }

  if (!Array.isArray(body.options) || body.options.length !== 4) {
    throw new AppError('A question must contain exactly four options', 400);
  }

  const keys = body.options.map((option) => option.key);
  if (new Set(keys).size !== 4 || keys.some((key) => !['A', 'B', 'C', 'D'].includes(key))) {
    throw new AppError('Options must use A, B, C, and D exactly once', 400);
  }

  if (!['A', 'B', 'C', 'D'].includes(body.answer) || !keys.includes(body.answer)) {
    throw new AppError('Answer must match a question option', 400);
  }

  if (type === 'text' && body.options.some((option) => !option.text?.trim())) {
    throw new AppError('Text questions require text for every option', 400);
  }

  return {
    type,
    name: body.name?.trim() || '',
    imageUrl: type === 'image' ? body.imageUrl || '' : '',
    imageData: type === 'image' ? body.imageData || '' : '',
    imageContentType: type === 'image' ? body.imageContentType || '' : '',
    imageName: type === 'image' ? body.imageName || '' : '',
    options: body.options.map((option) => ({
      key: option.key,
      text: option.text?.trim() || '',
      imageUrl: option.imageUrl || '',
    })),
    answer: body.answer,
    completed: body.completed !== false,
    durationSeconds: Number(body.durationSeconds) || 300,
  };
};

const createController = (Model) => ({
  getAll: catchAsync(async (req, res) => {
    const questions = await Model.find({ completed: true }).sort({ id: 1 });
    const publicQuestions = questions.map((question) => {
      const publicQuestion = question.toObject();
      delete publicQuestion.answer;
      return publicQuestion;
    });
    res.status(200).json({ status: 'success', results: publicQuestions.length, data: publicQuestions });
  }),
  getAdminAll: catchAsync(async (req, res) => {
    const questions = await Model.find().sort({ id: 1 });
    res.status(200).json({ status: 'success', results: questions.length, data: questions });
  }),
  create: catchAsync(async (req, res, next) => {
    let questionData;
    try { questionData = normalizeAndValidateQuestion(req.body); }
    catch (error) { return next(error); }

    const latestQuestion = await Model.findOne().sort({ id: -1 }).select('id');
    const questionId = latestQuestion ? latestQuestion.id + 1 : 1;

    const question = await Model.create({ ...questionData, id: questionId });
    res.status(201).json({ status: 'success', data: question });
  }),
  update: catchAsync(async (req, res, next) => {
    const questionId = Number(req.params.id);
    const existing = await Model.findOne({ id: questionId });
    if (!existing) return next(new AppError('Question not found', 404));

    const merged = { ...existing.toObject(), ...req.body };
    let questionData;
    try { questionData = normalizeAndValidateQuestion(merged); }
    catch (error) { return next(error); }

    const question = await Model.findOneAndUpdate(
      { id: questionId },
      questionData,
      { new: true, runValidators: true }
    );
    res.status(200).json({ status: 'success', data: question });
  }),
  delete: catchAsync(async (req, res, next) => {
    const questionId = Number(req.params.id);
    const question = await Model.findOneAndDelete({ id: questionId });
    if (!question) return next(new AppError('Question not found', 404));
    res.status(204).end();
  }),
});

module.exports = {
  quizController: createController(QuizQuestion),
  assignmentController: createController(AssignmentQuestion),
};
