const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, required: true, unique: true },
  description: { type: String },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
  classes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Class' }],
  creditHours: { type: Number, default: 3 },
  type: { type: String, enum: ['core', 'elective', 'lab', 'activity'], default: 'core' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Subject', subjectSchema);
