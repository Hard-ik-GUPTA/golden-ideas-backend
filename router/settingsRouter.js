const express = require('express');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const QuizSettings = require('../models/QuizSettings');

const router = express.Router();

router.get('/quiz', async (req, res, next) => {
  try {
    const settings = await QuizSettings.findOne().sort({ updatedAt: -1 });
    res.status(200).json({ status: 'success', data: { durationSeconds: settings?.durationSeconds || 5400 } });
  } catch (error) { next(error); }
});

router.put('/quiz', protect, restrictTo('admin'), async (req, res, next) => {
  try {
    const durationSeconds = Number(req.body.durationSeconds);
    if (!Number.isInteger(durationSeconds) || durationSeconds < 60 || durationSeconds > 86400) {
      return res.status(400).json({ status: 'fail', message: 'Duration must be between 1 minute and 24 hours' });
    }

    const settings = await QuizSettings.findOneAndUpdate({}, { durationSeconds }, { upsert: true, new: true, setDefaultsOnInsert: true });
    res.status(200).json({ status: 'success', data: settings });
  } catch (error) { next(error); }
});

module.exports = router;
