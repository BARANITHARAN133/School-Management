const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  feeType: { type: String, enum: ['tuition', 'transport', 'library', 'sports', 'lab', 'exam', 'uniform', 'misc'], required: true },
  description: { type: String },
  amount: { type: Number, required: true },
  paidAmount: { type: Number, default: 0 },
  dueDate: { type: Date, required: true },
  paidDate: { type: Date },
  status: { type: String, enum: ['paid', 'pending', 'partial', 'overdue'], default: 'pending' },
  paymentMethod: { type: String, enum: ['cash', 'card', 'online', 'cheque', 'bank_transfer'], },
  transactionId: { type: String },
  receiptNumber: { type: String, unique: true, sparse: true },
  academicYear: { type: String, default: '2024-25' },
  term: { type: String },
  collectedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  remarks: { type: String },
}, { timestamps: true });

feeSchema.pre('save', function(next) {
  if (this.paidAmount >= this.amount) this.status = 'paid';
  else if (this.paidAmount > 0) this.status = 'partial';
  else if (new Date() > this.dueDate) this.status = 'overdue';
  else this.status = 'pending';
  
  if (!this.receiptNumber && this.status === 'paid') {
    this.receiptNumber = `RCP${Date.now()}`;
  }
  next();
});

module.exports = mongoose.model('Fee', feeSchema);
