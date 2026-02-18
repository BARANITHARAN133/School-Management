const Student = require('../models/Student');
const Class = require('../models/Class');

exports.getStudents = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, classId, status, gender } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { studentId: { $regex: search, $options: 'i' } },
        { admissionNumber: { $regex: search, $options: 'i' } }
      ];
    }
    if (classId) query.class = classId;
    if (status) query.status = status;
    if (gender) query.gender = gender;

    const total = await Student.countDocuments(query);
    const students = await Student.find(query)
      .populate('class', 'name section grade')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ success: true, data: students, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate('class', 'name section grade');
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createStudent = async (req, res) => {
  try {
    const student = await Student.create(req.body);
    if (student.class) {
      await Class.findByIdAndUpdate(student.class, { $addToSet: { students: student._id } });
    }
    res.status(201).json({ success: true, data: student, message: 'Student created successfully' });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Student with this email already exists' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('class', 'name section grade');
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: student, message: 'Student updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    if (student.class) {
      await Class.findByIdAndUpdate(student.class, { $pull: { students: student._id } });
    }
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getStudentStats = async (req, res) => {
  try {
    const total = await Student.countDocuments();
    const active = await Student.countDocuments({ status: 'active' });
    const male = await Student.countDocuments({ gender: 'Male' });
    const female = await Student.countDocuments({ gender: 'Female' });
    const newThisMonth = await Student.countDocuments({
      createdAt: { $gte: new Date(new Date().setDate(1)) }
    });
    res.json({ success: true, data: { total, active, male, female, newThisMonth } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
