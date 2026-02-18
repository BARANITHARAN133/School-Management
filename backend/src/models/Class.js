const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
  name: { type: String, required: true },
  section: { type: String, required: true },
  grade: { type: String, required: true },
  classTeacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
  subjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subject' }],
  students: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
  room: { type: String },
  capacity: { type: Number, default: 40 },
  academicYear: { type: String, default: '2024-25' },
  schedule: [{
    day: { type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
    startTime: String,
    endTime: String,
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
  }],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

classSchema.virtual('totalStudents').get(function() {
  return this.students.length;
});

module.exports = mongoose.model('Class', classSchema);
