import React, { useState, useEffect, useCallback } from 'react';
import { studentAPI, classAPI } from '../utils/api';
import { Plus, Search, Edit2, Trash2, X, Loader2, Eye, Users, Filter } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const INITIAL_FORM = {
  firstName: '', lastName: '', email: '', phone: '', gender: 'Male',
  dateOfBirth: '', class: '', rollNumber: '', parentName: '', parentPhone: '',
  parentEmail: '', bloodGroup: 'A+', address: { city: '', state: '', country: 'India' },
  status: 'active'
};

const StudentModal = ({ student, classes, onClose, onSave }) => {
  const [form, setForm] = useState(student || INITIAL_FORM);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('address.')) {
      setForm(prev => ({ ...prev, address: { ...prev.address, [name.split('.')[1]]: value } }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (student?._id) {
        await studentAPI.update(student._id, form);
        toast.success('Student updated!');
      } else {
        await studentAPI.create(form);
        toast.success('Student added!');
      }
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving student');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-bold text-gray-800">{student ? 'Edit Student' : 'Add New Student'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">First Name *</label>
              <input name="firstName" value={form.firstName} onChange={handleChange} className="input-field" required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Last Name *</label>
              <input name="lastName" value={form.lastName} onChange={handleChange} className="input-field" required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Email *</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} className="input-field" required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
              <input name="phone" value={form.phone} onChange={handleChange} className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Gender</label>
              <select name="gender" value={form.gender} onChange={handleChange} className="input-field">
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Date of Birth</label>
              <input name="dateOfBirth" type="date" value={form.dateOfBirth?.split('T')[0] || ''} onChange={handleChange} className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Class</label>
              <select name="class" value={form.class?._id || form.class || ''} onChange={handleChange} className="input-field">
                <option value="">Select Class</option>
                {classes.map(c => <option key={c._id} value={c._id}>{c.name} {c.section}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Roll Number</label>
              <input name="rollNumber" value={form.rollNumber} onChange={handleChange} className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Blood Group</label>
              <select name="bloodGroup" value={form.bloodGroup} onChange={handleChange} className="input-field">
                {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bg => <option key={bg}>{bg}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
              <select name="status" value={form.status} onChange={handleChange} className="input-field">
                <option value="active">Active</option><option value="inactive">Inactive</option>
                <option value="graduated">Graduated</option><option value="transferred">Transferred</option>
              </select>
            </div>
          </div>
          <div className="border-t pt-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Parent / Guardian Info</p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Parent Name</label>
                <input name="parentName" value={form.parentName} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Parent Phone</label>
                <input name="parentPhone" value={form.parentPhone} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Parent Email</label>
                <input name="parentEmail" type="email" value={form.parentEmail} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">City</label>
                <input name="address.city" value={form.address?.city || ''} onChange={handleChange} className="input-field" />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {student ? 'Update Student' : 'Add Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Students = () => {
  const { isAdmin } = useAuth();
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterClass, setFilterClass] = useState('');
  const [filterGender, setFilterGender] = useState('');
  const [modal, setModal] = useState(null);
  const [stats, setStats] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const [studRes, classRes, statsRes] = await Promise.all([
        studentAPI.getAll({ search, classId: filterClass, gender: filterGender, page, limit: 15 }),
        classAPI.getAll(),
        studentAPI.getStats()
      ]);
      setStudents(studRes.data.data);
      setTotalPages(studRes.data.pages);
      setClasses(classRes.data.data);
      setStats(statsRes.data.data);
    } catch (err) {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  }, [search, filterClass, filterGender, page]);

  useEffect(() => { loadStudents(); }, [loadStudents]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this student?')) return;
    try {
      await studentAPI.delete(id);
      toast.success('Student deleted');
      loadStudents();
    } catch (err) {
      toast.error('Failed to delete student');
    }
  };

  const statusBadge = (status) => {
    const map = { active: 'badge-green', inactive: 'badge-gray', graduated: 'badge-blue', transferred: 'badge-yellow' };
    return <span className={map[status] || 'badge-gray'}>{status}</span>;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Students</h1>
          <p className="text-gray-500 text-sm">Manage all enrolled students</p>
        </div>
        {isAdmin && (
          <button onClick={() => setModal({ type: 'add' })} className="btn-primary flex items-center gap-2 w-fit">
            <Plus className="w-4 h-4" />Add Student
          </button>
        )}
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total', value: stats.total, color: 'text-blue-600 bg-blue-50' },
            { label: 'Active', value: stats.active, color: 'text-green-600 bg-green-50' },
            { label: 'Male', value: stats.male, color: 'text-indigo-600 bg-indigo-50' },
            { label: 'Female', value: stats.female, color: 'text-pink-600 bg-pink-50' },
          ].map(s => (
            <div key={s.label} className={`card p-4 ${s.color} border-0`}>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs font-medium mt-0.5">{s.label} Students</p>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input className="input-field pl-9" placeholder="Search students..." value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="input-field sm:w-44" value={filterClass} onChange={(e) => { setFilterClass(e.target.value); setPage(1); }}>
          <option value="">All Classes</option>
          {classes.map(c => <option key={c._id} value={c._id}>{c.name} {c.section}</option>)}
        </select>
        <select className="input-field sm:w-36" value={filterGender} onChange={(e) => { setFilterGender(e.target.value); setPage(1); }}>
          <option value="">All Genders</option>
          <option value="Male">Male</option><option value="Female">Female</option>
        </select>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="table-header">
                <th className="px-6 py-3 text-left">Student</th>
                <th className="px-6 py-3 text-left">ID</th>
                <th className="px-6 py-3 text-left">Class</th>
                <th className="px-6 py-3 text-left">Gender</th>
                <th className="px-6 py-3 text-left">Parent</th>
                <th className="px-6 py-3 text-left">Status</th>
                {isAdmin && <th className="px-6 py-3 text-left">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan="7" className="text-center py-12">
                  <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                </td></tr>
              ) : students.length === 0 ? (
                <tr><td colSpan="7" className="text-center py-12 text-gray-400">
                  <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No students found</p>
                </td></tr>
              ) : students.map(s => (
                <tr key={s._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-bold text-blue-600">{s.firstName?.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{s.firstName} {s.lastName}</p>
                        <p className="text-xs text-gray-500">{s.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600 font-mono text-xs">{s.studentId}</td>
                  <td className="px-6 py-4 text-gray-600">{s.class?.name} {s.class?.section}</td>
                  <td className="px-6 py-4 text-gray-600">{s.gender}</td>
                  <td className="px-6 py-4 text-gray-600">{s.parentName || '—'}</td>
                  <td className="px-6 py-4">{statusBadge(s.status)}</td>
                  {isAdmin && (
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => setModal({ type: 'edit', student: s })} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(s._id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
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

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-gray-100">
            <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50">Previous</button>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <StudentModal
          student={modal.type === 'edit' ? modal.student : null}
          classes={classes}
          onClose={() => setModal(null)}
          onSave={() => { setModal(null); loadStudents(); }}
        />
      )}
    </div>
  );
};

export default Students;
