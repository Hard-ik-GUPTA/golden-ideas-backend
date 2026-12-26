const express = require('express');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { quizController, assignmentController } = require('../controllers/categoryQuestionController');

const router = express.Router();

router.get('/quiz', quizController.getAll);
router.get('/assignment', assignmentController.getAll);

router.use(protect, restrictTo('admin'));

router.get('/quiz/admin', quizController.getAdminAll);
router.post('/quiz', quizController.create);
router.patch('/quiz/:id', quizController.update);
router.delete('/quiz/:id', quizController.delete);

router.get('/assignment/admin', assignmentController.getAdminAll);
router.post('/assignment', assignmentController.create);
router.patch('/assignment/:id', assignmentController.update);
router.delete('/assignment/:id', assignmentController.delete);

module.exports = router;
