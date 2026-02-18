const express = require('express');
const router = express.Router();
const { getGrades, createGrade, updateGrade, deleteGrade, getStudentReportCard, bulkCreateGrades } = require('../controllers/gradeController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getGrades);
router.post('/', authorize('admin', 'teacher'), createGrade);
router.post('/bulk', authorize('admin', 'teacher'), bulkCreateGrades);
router.get('/student/:studentId/report-card', getStudentReportCard);
router.put('/:id', authorize('admin', 'teacher'), updateGrade);
router.delete('/:id', authorize('admin'), deleteGrade);

module.exports = router;
