const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  examType: { type: String, enum: ['unit_test', 'midterm', 'final', 'assignment', 'practical', 'quiz'], required: true },
  examName: { type: String },
  totalMarks: { type: Number, required: true },
  obtainedMarks: { type: Number, required: true },
  grade: { type: String },
  gradePoints: { type: Number },
  remarks: { type: String },
  examDate: { type: Date },
  academicYear: { type: String, default: '2024-25' },
  term: { type: String, enum: ['Term 1', 'Term 2', 'Term 3', 'Annual'], default: 'Term 1' },
  markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
}, { timestamps: true });

gradeSchema.pre('save', function(next) {
  const percentage = (this.obtainedMarks / this.totalMarks) * 100;
  if (percentage >= 90) { this.grade = 'A+'; this.gradePoints = 10; }
  else if (percentage >= 80) { this.grade = 'A'; this.gradePoints = 9; }
  else if (percentage >= 70) { this.grade = 'B+'; this.gradePoints = 8; }
  else if (percentage >= 60) { this.grade = 'B'; this.gradePoints = 7; }
  else if (percentage >= 50) { this.grade = 'C+'; this.gradePoints = 6; }
  else if (percentage >= 40) { this.grade = 'C'; this.gradePoints = 5; }
  else if (percentage >= 33) { this.grade = 'D'; this.gradePoints = 4; }
  else { this.grade = 'F'; this.gradePoints = 0; }
  next();
});

module.exports = mongoose.model('Grade', gradeSchema);
