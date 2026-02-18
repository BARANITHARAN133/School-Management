import React, { useState, useEffect, useCallback } from 'react';
import { teacherAPI, subjectAPI, classAPI } from '../utils/api';
import { Plus, Search, Edit2, Trash2, X, Loader2, GraduationCap } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const INIT = {
  firstName: '', lastName: '', email: '', phone: '', gender: 'Male',
  qualification: '', specialization: '', experience: 0, salary: 0,
  status: 'active', address: { city: '', state: '', country: 'India' }
};

const TeacherModal = ({ teacher, onClose, onSave }) => {
  const [form, setForm] = useState(teacher || INIT);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('address.')) {
      setForm(p => ({ ...p, address: { ...p.address, [name.split('.')[1]]: value } }));
    } else {
      setForm(p => ({ ...p, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (teacher?._id) { await teacherAPI.update(teacher._id, form); toast.success('Teacher updated!'); }
      else { await teacherAPI.create(form); toast.success('Teacher added!'); }
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving teacher');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-bold text-gray-800">{teacher ? 'Edit Teacher' : 'Add New Teacher'}</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'First Name *', name: 'firstName', type: 'text', required: true },
              { label: 'Last Name *', name: 'lastName', type: 'text', required: true },
              { label: 'Email *', name: 'email', type: 'email', required: true },
              { label: 'Phone', name: 'phone', type: 'text' },
              { label: 'Qualification', name: 'qualification', type: 'text' },
              { label: 'Specialization', name: 'specialization', type: 'text' },
              { label: 'Experience (Years)', name: 'experience', type: 'number' },
              { label: 'Salary (₹)', name: 'salary', type: 'number' },
            ].map(f => (
              <div key={f.name}>
                <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
                <input name={f.name} type={f.type} value={form[f.name] || ''} onChange={handleChange} className="input-field" required={f.required} />
              </div>
            ))}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Gender</label>
              <select name="gender" value={form.gender} onChange={handleChange} className="input-field">
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
              <select name="status" value={form.status} onChange={handleChange} className="input-field">
                <option value="active">Active</option><option value="inactive">Inactive</option>
                <option value="on_leave">On Leave</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">City</label>
              <input name="address.city" value={form.address?.city || ''} onChange={handleChange} className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">State</label>
              <input name="address.state" value={form.address?.state || ''} onChange={handleChange} className="input-field" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {teacher ? 'Update' : 'Add Teacher'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Teachers = () => {
  const { isAdmin } = useAuth();
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [stats, setStats] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [tRes, statsRes] = await Promise.all([
        teacherAPI.getAll({ search }),
        teacherAPI.getStats()
      ]);
      setTeachers(tRes.data.data);
      setStats(statsRes.data.data);
    } catch (err) {
      toast.error('Failed to load teachers');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this teacher?')) return;
    try {
      await teacherAPI.delete(id);
      toast.success('Teacher deleted');
      load();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Teachers</h1>
          <p className="text-gray-500 text-sm">Manage teaching staff</p>
        </div>
        {isAdmin && (
          <button onClick={() => setModal({ type: 'add' })} className="btn-primary flex items-center gap-2 w-fit">
            <Plus className="w-4 h-4" />Add Teacher
          </button>
        )}
      </div>

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total', value: stats.total, color: 'text-purple-600 bg-purple-50' },
            { label: 'Active', value: stats.active, color: 'text-green-600 bg-green-50' },
            { label: 'Male', value: stats.male, color: 'text-blue-600 bg-blue-50' },
            { label: 'Female', value: stats.female, color: 'text-pink-600 bg-pink-50' },
          ].map(s => (
            <div key={s.label} className={`card p-4 ${s.color} border-0`}>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs font-medium">{s.label} Teachers</p>
            </div>
          ))}
        </div>
      )}

      <div className="card p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input className="input-field pl-9" placeholder="Search teachers..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="table-header">
                <th className="px-6 py-3 text-left">Teacher</th>
                <th className="px-6 py-3 text-left">ID</th>
                <th className="px-6 py-3 text-left">Specialization</th>
                <th className="px-6 py-3 text-left">Experience</th>
                <th className="px-6 py-3 text-left">Salary</th>
                <th className="px-6 py-3 text-left">Status</th>
                {isAdmin && <th className="px-6 py-3 text-left">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan="7" className="text-center py-12">
                  <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                </td></tr>
              ) : teachers.length === 0 ? (
                <tr><td colSpan="7" className="text-center py-12 text-gray-400">
                  <GraduationCap className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No teachers found</p>
                </td></tr>
              ) : teachers.map(t => (
                <tr key={t._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-purple-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-bold text-purple-600">{t.firstName?.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{t.firstName} {t.lastName}</p>
                        <p className="text-xs text-gray-500">{t.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-gray-600">{t.teacherId}</td>
                  <td className="px-6 py-4 text-gray-600">{t.specialization || '—'}</td>
                  <td className="px-6 py-4 text-gray-600">{t.experience} yrs</td>
                  <td className="px-6 py-4 text-gray-600">₹{t.salary?.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={t.status === 'active' ? 'badge-green' : t.status === 'on_leave' ? 'badge-yellow' : 'badge-gray'}>
                      {t.status?.replace('_', ' ')}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => setModal({ type: 'edit', teacher: t })} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(t._id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg">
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
      </div>

      {modal && (
        <TeacherModal
          teacher={modal.type === 'edit' ? modal.teacher : null}
          onClose={() => setModal(null)}
          onSave={() => { setModal(null); load(); }}
        />
      )}
    </div>
  );
};

export default Teachers;
