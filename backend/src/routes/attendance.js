const express = require('express');
const router = express.Router();
const { markAttendance, getAttendance, getStudentAttendanceSummary, getClassAttendanceSummary } = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getAttendance);
router.post('/', authorize('admin', 'teacher'), markAttendance);
router.get('/student/:studentId/summary', getStudentAttendanceSummary);
router.get('/class/:classId/summary', getClassAttendanceSummary);

module.exports = router;
