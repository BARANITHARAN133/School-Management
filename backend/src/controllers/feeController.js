const Fee = require('../models/Fee');
const Student = require('../models/Student');

exports.getFees = async (req, res) => {
  try {
    const { studentId, status, feeType, academicYear, page = 1, limit = 20 } = req.query;
    const query = {};
    if (studentId) query.student = studentId;
    if (status) query.status = status;
    if (feeType) query.feeType = feeType;
    if (academicYear) query.academicYear = academicYear;

    const total = await Fee.countDocuments(query);
    const fees = await Fee.find(query)
      .populate('student', 'firstName lastName studentId admissionNumber')
      .sort({ dueDate: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ success: true, data: fees, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getFee = async (req, res) => {
  try {
    const fee = await Fee.findById(req.params.id).populate('student', 'firstName lastName studentId email');
    if (!fee) return res.status(404).json({ success: false, message: 'Fee record not found' });
    res.json({ success: true, data: fee });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createFee = async (req, res) => {
  try {
    const fee = await Fee.create({ ...req.body, collectedBy: req.user._id });
    await Student.findByIdAndUpdate(req.body.student, { feeStatus: fee.status });
    res.status(201).json({ success: true, data: fee, message: 'Fee record created' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateFee = async (req, res) => {
  try {
    const fee = await Fee.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('student', 'firstName lastName studentId');
    if (!fee) return res.status(404).json({ success: false, message: 'Fee not found' });
    await Student.findByIdAndUpdate(fee.student._id, { feeStatus: fee.status });
    res.json({ success: true, data: fee, message: 'Fee updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteFee = async (req, res) => {
  try {
    const fee = await Fee.findByIdAndDelete(req.params.id);
    if (!fee) return res.status(404).json({ success: false, message: 'Fee not found' });
    res.json({ success: true, message: 'Fee deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getFeeStats = async (req, res) => {
  try {
    const { academicYear = '2024-25' } = req.query;
    const fees = await Fee.find({ academicYear });
    const totalAmount = fees.reduce((sum, f) => sum + f.amount, 0);
    const collectedAmount = fees.reduce((sum, f) => sum + f.paidAmount, 0);
    const pendingAmount = totalAmount - collectedAmount;
    const paid = fees.filter(f => f.status === 'paid').length;
    const pending = fees.filter(f => f.status === 'pending').length;
    const overdue = fees.filter(f => f.status === 'overdue').length;
    res.json({ success: true, data: { totalAmount, collectedAmount, pendingAmount, paid, pending, overdue, total: fees.length } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
