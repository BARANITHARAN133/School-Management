const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
  teacherId: { type: String, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String },
  dateOfBirth: { type: Date },
  gender: { type: String, enum: ['Male', 'Female', 'Other'] },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: { type: String, default: 'India' }
  },
  qualification: { type: String },
  specialization: { type: String },
  experience: { type: Number, default: 0 },
  joinDate: { type: Date, default: Date.now },
  salary: { type: Number, default: 0 },
  subjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subject' }],
  classes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Class' }],
  photo: { type: String, default: '' },
  status: { type: String, enum: ['active', 'inactive', 'on_leave'], default: 'active' },
  bloodGroup: { type: String },
  emergencyContact: {
    name: String,
    phone: String,
    relationship: String
  },
}, { timestamps: true });

teacherSchema.pre('save', async function(next) {
  if (!this.teacherId) {
    const count = await mongoose.model('Teacher').countDocuments();
    this.teacherId = `TCH${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

teacherSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

module.exports = mongoose.model('Teacher', teacherSchema);
