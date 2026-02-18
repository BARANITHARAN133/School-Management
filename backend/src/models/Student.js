const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  studentId: { type: String, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true },
  dateOfBirth: { type: Date },
  gender: { type: String, enum: ['Male', 'Female', 'Other'] },
  phone: { type: String },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: { type: String, default: 'India' }
  },
  class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class' },
  rollNumber: { type: String },
  admissionDate: { type: Date, default: Date.now },
  admissionNumber: { type: String, unique: true },
  parentName: { type: String },
  parentPhone: { type: String },
  parentEmail: { type: String },
  bloodGroup: { type: String, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', ''] },
  religion: { type: String },
  nationality: { type: String, default: 'Indian' },
  photo: { type: String, default: '' },
  status: { type: String, enum: ['active', 'inactive', 'graduated', 'transferred'], default: 'active' },
  feeStatus: { type: String, enum: ['paid', 'pending', 'partial'], default: 'pending' },
}, { timestamps: true });

studentSchema.pre('save', async function(next) {
  if (!this.studentId) {
    const count = await mongoose.model('Student').countDocuments();
    this.studentId = `STU${String(count + 1).padStart(5, '0')}`;
  }
  if (!this.admissionNumber) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('Student').countDocuments();
    this.admissionNumber = `ADM${year}${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

studentSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

module.exports = mongoose.model('Student', studentSchema);
