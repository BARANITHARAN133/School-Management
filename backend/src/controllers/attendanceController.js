const Attendance = require('../models/Attendance');
const Student = require('../models/Student');

exports.markAttendance = async (req, res) => {
  try {
    const { classId, date, attendanceData } = req.body;
    // attendanceData = [{ studentId, status, remarks }]
    const results = [];
    for (const item of attendanceData) {
      const attendance = await Attendance.findOneAndUpdate(
        { student: item.studentId, class: classId, date: new Date(date) },
        { status: item.status, remarks: item.remarks, markedBy: req.user._id },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      results.push(attendance);
    }
    res.json({ success: true, data: results, message: 'Attendance marked successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAttendance = async (req, res) => {
  try {
    const { classId, date, studentId, startDate, endDate } = req.query;
    const query = {};
    if (classId) query.class = classId;
    if (studentId) query.student = studentId;
    if (date) query.date = new Date(date);
    if (startDate && endDate) {
      query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    const attendance = await Attendance.find(query)
      .populate('student', 'firstName lastName studentId')
      .populate('class', 'name section grade')
      .sort({ date: -1 });

    res.json({ success: true, data: attendance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getStudentAttendanceSummary = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { month, year, classId } = req.query;
    const query = { student: studentId };
    if (classId) query.class = classId;

    const currentYear = year || new Date().getFullYear();
    const currentMonth = month || new Date().getMonth() + 1;
    query.date = {
      $gte: new Date(currentYear, currentMonth - 1, 1),
      $lte: new Date(currentYear, currentMonth, 0)
    };

    const records = await Attendance.find(query);
    const summary = {
      total: records.length,
      present: records.filter(r => r.status === 'present').length,
      absent: records.filter(r => r.status === 'absent').length,
      late: records.filter(r => r.status === 'late').length,
      excused: records.filter(r => r.status === 'excused').length,
    };
    summary.percentage = summary.total > 0 ? ((summary.present / summary.total) * 100).toFixed(1) : 0;

    res.json({ success: true, data: { summary, records } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getClassAttendanceSummary = async (req, res) => {
  try {
    const { classId } = req.params;
    const { date } = req.query;
    const targetDate = date ? new Date(date) : new Date();
    const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

    const records = await Attendance.find({
      class: classId,
      date: { $gte: startOfDay, $lte: endOfDay }
    }).populate('student', 'firstName lastName studentId');

    const summary = {
      total: records.length,
      present: records.filter(r => r.status === 'present').length,
      absent: records.filter(r => r.status === 'absent').length,
      late: records.filter(r => r.status === 'late').length,
    };

    res.json({ success: true, data: { summary, records } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
