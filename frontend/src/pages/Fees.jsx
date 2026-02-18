import React, { useState, useEffect } from 'react';
import { feeAPI, studentAPI } from '../utils/api';
import { Plus, Edit2, Trash2, X, Loader2, DollarSign, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const INIT_FEE = {
  student: '', feeType: 'tuition', description: '', amount: '',
  paidAmount: 0, dueDate: '', paymentMethod: '', academicYear: '2024-25', term: 'Term 1', remarks: ''
};

const FeeModal = ({ fee, students, onClose, onSave }) => {
  const [form, setForm] = useState(fee ? {
    ...fee,
    student: fee.student?._id || fee.student || '',
    dueDate: fee.dueDate ? fee.dueDate.split('T')[0] : ''
  } : INIT_FEE);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (fee?._id) { await feeAPI.update(fee._id, form); toast.success('Fee updated!'); }
      else { await feeAPI.create(form); toast.success('Fee record created!'); }
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving fee');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-bold text-gray-800">{fee ? 'Edit Fee' : 'Add Fee Record'}</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Student *</label>
            <select className="input-field" value={form.student} onChange={e => setForm(p => ({...p, student: e.target.value}))} required>
              <option value="">Select Student</option>
              {students.map(s => <option key={s._id} value={s._id}>{s.firstName} {s.lastName} ({s.studentId})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Fee Type *</label>
              <select className="input-field" value={form.feeType} onChange={e => setForm(p => ({...p, feeType: e.target.value}))} required>
                {['tuition', 'transport', 'library', 'sports', 'lab', 'exam', 'uniform', 'misc'].map(t => (
                  <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Due Date *</label>
              <input type="date" className="input-field" value={form.dueDate} onChange={e => setForm(p => ({...p, dueDate: e.target.value}))} required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Total Amount (₹) *</label>
              <input type="number" className="input-field" value={form.amount} onChange={e => setForm(p => ({...p, amount: Number(e.target.value)}))} required min="0" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Paid Amount (₹)</label>
              <input type="number" className="input-field" value={form.paidAmount} onChange={e => setForm(p => ({...p, paidAmount: Number(e.target.value)}))} min="0" max={form.amount} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Payment Method</label>
              <select className="input-field" value={form.paymentMethod} onChange={e => setForm(p => ({...p, paymentMethod: e.target.value}))}>
                <option value="">Select Method</option>
                <option value="cash">Cash</option><option value="card">Card</option>
                <option value="online">Online</option><option value="cheque">Cheque</option>
                <option value="bank_transfer">Bank Transfer</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Term</label>
              <select className="input-field" value={form.term} onChange={e => setForm(p => ({...p, term: e.target.value}))}>
                <option>Term 1</option><option>Term 2</option><option>Term 3</option><option>Annual</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
            <input className="input-field" value={form.description} onChange={e => setForm(p => ({...p, description: e.target.value}))} placeholder="Optional description" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Remarks</label>
            <textarea className="input-field h-16 resize-none" value={form.remarks} onChange={e => setForm(p => ({...p, remarks: e.target.value}))} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {fee ? 'Update Fee' : 'Create Fee Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Fees = () => {
  const { isAdmin } = useAuth();
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [filter, setFilter] = useState({ status: '', feeType: '' });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = async () => {
    setLoading(true);
    try {
      const [fRes, sRes, statsRes] = await Promise.all([
        feeAPI.getAll({ ...filter, page, limit: 15 }),
        studentAPI.getAll({ limit: 100 }),
        feeAPI.getStats()
      ]);
      setFees(fRes.data.data);
      setTotalPages(fRes.data.pages);
      setStudents(sRes.data.data);
      setStats(statsRes.data.data);
    } catch (err) {
      toast.error('Failed to load fees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [filter, page]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this fee record?')) return;
    try {
      await feeAPI.delete(id);
      toast.success('Fee deleted');
      load();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const statusBadge = (status) => {
    const map = { paid: 'badge-green', pending: 'badge-yellow', partial: 'badge-blue', overdue: 'badge-red' };
    return <span className={map[status] || 'badge-gray'}>{status}</span>;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fee Management</h1>
          <p className="text-gray-500 text-sm">Track and manage student fees</p>
        </div>
        {isAdmin && (
          <button onClick={() => setModal({ type: 'add' })} className="btn-primary flex items-center gap-2 w-fit">
            <Plus className="w-4 h-4" />Add Fee Record
          </button>
        )}
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="card p-4 bg-blue-50 border-0">
            <div className="flex items-center gap-3">
              <DollarSign className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-xl font-bold text-blue-800">₹{(stats.totalAmount / 1000).toFixed(0)}K</p>
                <p className="text-xs text-blue-600">Total Amount</p>
              </div>
            </div>
          </div>
          <div className="card p-4 bg-green-50 border-0">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-xl font-bold text-green-800">₹{(stats.collectedAmount / 1000).toFixed(0)}K</p>
                <p className="text-xs text-green-600">Collected ({stats.paid} paid)</p>
              </div>
            </div>
          </div>
          <div className="card p-4 bg-yellow-50 border-0">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-8 h-8 text-yellow-600" />
              <div>
                <p className="text-xl font-bold text-yellow-800">₹{(stats.pendingAmount / 1000).toFixed(0)}K</p>
                <p className="text-xs text-yellow-600">Pending ({stats.pending})</p>
              </div>
            </div>
          </div>
          <div className="card p-4 bg-red-50 border-0">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-red-600" />
              <div>
                <p className="text-xl font-bold text-red-800">{stats.overdue}</p>
                <p className="text-xs text-red-600">Overdue Records</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <select className="input-field sm:w-44" value={filter.status} onChange={e => { setFilter(p => ({...p, status: e.target.value})); setPage(1); }}>
          <option value="">All Status</option>
          <option value="paid">Paid</option><option value="pending">Pending</option>
          <option value="partial">Partial</option><option value="overdue">Overdue</option>
        </select>
        <select className="input-field sm:w-44" value={filter.feeType} onChange={e => { setFilter(p => ({...p, feeType: e.target.value})); setPage(1); }}>
          <option value="">All Fee Types</option>
          {['tuition', 'transport', 'library', 'sports', 'lab', 'exam', 'uniform', 'misc'].map(t => (
            <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="table-header">
                <th className="px-6 py-3 text-left">Student</th>
                <th className="px-6 py-3 text-left">Fee Type</th>
                <th className="px-6 py-3 text-left">Total</th>
                <th className="px-6 py-3 text-left">Paid</th>
                <th className="px-6 py-3 text-left">Balance</th>
                <th className="px-6 py-3 text-left">Due Date</th>
                <th className="px-6 py-3 text-left">Status</th>
                {isAdmin && <th className="px-6 py-3 text-left">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan="8" className="text-center py-12">
                  <div className="w-8 h-8 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                </td></tr>
              ) : fees.length === 0 ? (
                <tr><td colSpan="8" className="text-center py-12 text-gray-400">
                  <DollarSign className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No fee records found</p>
                </td></tr>
              ) : fees.map(f => (
                <tr key={f._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-semibold text-gray-800">{f.student?.firstName} {f.student?.lastName}</p>
                    <p className="text-xs text-gray-500">{f.student?.studentId}</p>
                  </td>
                  <td className="px-6 py-4 capitalize text-gray-600">{f.feeType}</td>
                  <td className="px-6 py-4 font-semibold text-gray-800">₹{f.amount?.toLocaleString()}</td>
                  <td className="px-6 py-4 text-green-600 font-medium">₹{f.paidAmount?.toLocaleString()}</td>
                  <td className="px-6 py-4 text-red-600 font-medium">₹{(f.amount - f.paidAmount)?.toLocaleString()}</td>
                  <td className="px-6 py-4 text-gray-600">{new Date(f.dueDate).toLocaleDateString('en-IN')}</td>
                  <td className="px-6 py-4">{statusBadge(f.status)}</td>
                  {isAdmin && (
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => setModal({ type: 'edit', fee: f })} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(f._id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t">
            <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50">Previous</button>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50">Next</button>
            </div>
          </div>
        )}
      </div>

      {modal && (
        <FeeModal
          fee={modal.type === 'edit' ? modal.fee : null}
          students={students}
          onClose={() => setModal(null)}
          onSave={() => { setModal(null); load(); }}
        />
      )}
    </div>
  );
};

export default Fees;
