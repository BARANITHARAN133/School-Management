const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Class = require('../models/Class');
const Fee = require('../models/Fee');
const Attendance = require('../models/Attendance');
const Grade = require('../models/Grade');

exports.getDashboardStats = async (req, res) => {
  try {
    const [totalStudents, totalTeachers, totalClasses] = await Promise.all([
      Student.countDocuments({ status: 'active' }),
      Teacher.countDocuments({ status: 'active' }),
      Class.countDocuments({ isActive: true })
    ]);

    const feeStats = await Fee.aggregate([
      { $group: { _id: null, totalAmount: { $sum: '$amount' }, collectedAmount: { $sum: '$paidAmount' } } }
    ]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const todayAttendance = await Attendance.aggregate([
      { $match: { date: { $gte: today, $lte: todayEnd } } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const recentStudents = await Student.find().sort({ createdAt: -1 }).limit(5).select('firstName lastName studentId class status admissionDate');
    const recentFees = await Fee.find().sort({ createdAt: -1 }).limit(5).populate('student', 'firstName lastName studentId');

    const attendanceMap = {};
    todayAttendance.forEach(item => { attendanceMap[item._id] = item.count; });

    const monthlyFees = await Fee.aggregate([
      {
        $group: {
          _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
          collected: { $sum: '$paidAmount' },
          total: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 6 }
    ]);

    res.json({
      success: true,
      data: {
        totalStudents, totalTeachers, totalClasses,
        totalRevenue: feeStats[0]?.totalAmount || 0,
        collectedRevenue: feeStats[0]?.collectedAmount || 0,
        todayAttendance: {
          present: attendanceMap['present'] || 0,
          absent: attendanceMap['absent'] || 0,
          late: attendanceMap['late'] || 0,
        },
        recentStudents,
        recentFees,
        monthlyFees
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
