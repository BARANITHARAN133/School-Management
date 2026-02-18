const Grade = require('../models/Grade');

exports.getGrades = async (req, res) => {
  try {
    const { studentId, classId, subjectId, examType, term, academicYear } = req.query;
    const query = {};
    if (studentId) query.student = studentId;
    if (classId) query.class = classId;
    if (subjectId) query.subject = subjectId;
    if (examType) query.examType = examType;
    if (term) query.term = term;
    if (academicYear) query.academicYear = academicYear;

    const grades = await Grade.find(query)
      .populate('student', 'firstName lastName studentId')
      .populate('subject', 'name code')
      .populate('class', 'name section grade')
      .sort({ examDate: -1 });

    res.json({ success: true, data: grades });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createGrade = async (req, res) => {
  try {
    const grade = await Grade.create(req.body);
    res.status(201).json({ success: true, data: grade, message: 'Grade added successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateGrade = async (req, res) => {
  try {
    const grade = await Grade.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!grade) return res.status(404).json({ success: false, message: 'Grade not found' });
    res.json({ success: true, data: grade, message: 'Grade updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteGrade = async (req, res) => {
  try {
    const grade = await Grade.findByIdAndDelete(req.params.id);
    if (!grade) return res.status(404).json({ success: false, message: 'Grade not found' });
    res.json({ success: true, message: 'Grade deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getStudentReportCard = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { term, academicYear } = req.query;
    const query = { student: studentId };
    if (term) query.term = term;
    if (academicYear) query.academicYear = academicYear;

    const grades = await Grade.find(query)
      .populate('subject', 'name code creditHours')
      .populate('class', 'name section grade');

    const totalMarks = grades.reduce((sum, g) => sum + g.totalMarks, 0);
    const obtainedMarks = grades.reduce((sum, g) => sum + g.obtainedMarks, 0);
    const percentage = totalMarks > 0 ? ((obtainedMarks / totalMarks) * 100).toFixed(2) : 0;
    const totalGradePoints = grades.reduce((sum, g) => sum + g.gradePoints, 0);
    const cgpa = grades.length > 0 ? (totalGradePoints / grades.length).toFixed(2) : 0;

    res.json({ success: true, data: { grades, summary: { totalMarks, obtainedMarks, percentage, cgpa } } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.bulkCreateGrades = async (req, res) => {
  try {
    const { grades } = req.body;
    const created = await Grade.insertMany(grades);
    res.status(201).json({ success: true, data: created, message: `${created.length} grades added` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
