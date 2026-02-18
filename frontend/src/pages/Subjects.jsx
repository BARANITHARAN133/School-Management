import React, { useState, useEffect } from 'react';
import { subjectAPI, teacherAPI } from '../utils/api';
import { Plus, Edit2, Trash2, X, Loader2, BookOpen } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const SubjectModal = ({ subject, teachers, onClose, onSave }) => {
  const [form, setForm] = useState(subject ? { ...subject, teacher: subject.teacher?._id || subject.teacher || '' } : { name: '', code: '', description: '', type: 'core', creditHours: 3, teacher: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (subject?._id) { await subjectAPI.update(subject._id, form); toast.success('Subject updated!'); }
      else { await subjectAPI.create(form); toast.success('Subject created!'); }
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving subject');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-bold text-gray-800">{subject ? 'Edit Subject' : 'Add Subject'}</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Subject Name *</label>
            <input className="input-field" value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))} required />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Subject Code *</label>
            <input className="input-field" value={form.code} onChange={e => setForm(p => ({...p, code: e.target.value.toUpperCase()}))} required placeholder="e.g. MATH101" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
            <textarea className="input-field h-20 resize-none" value={form.description} onChange={e => setForm(p => ({...p, description: e.target.value}))} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Type</label>
              <select className="input-field" value={form.type} onChange={e => setForm(p => ({...p, type: e.target.value}))}>
                <option value="core">Core</option><option value="elective">Elective</option>
                <option value="lab">Lab</option><option value="activity">Activity</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Credit Hours</label>
              <input type="number" className="input-field" value={form.creditHours} onChange={e => setForm(p => ({...p, creditHours: Number(e.target.value)}))} min="1" max="6" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Assigned Teacher</label>
            <select className="input-field" value={form.teacher} onChange={e => setForm(p => ({...p, teacher: e.target.value}))}>
              <option value="">Select Teacher</option>
              {teachers.map(t => <option key={t._id} value={t._id}>{t.firstName} {t.lastName}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {subject ? 'Update' : 'Add Subject'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Subjects = () => {
  const { isAdmin } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [sRes, tRes] = await Promise.all([subjectAPI.getAll(), teacherAPI.getAll()]);
      setSubjects(sRes.data.data);
      setTeachers(tRes.data.data);
    } catch (err) {
      toast.error('Failed to load subjects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this subject?')) return;
    try {
      await subjectAPI.delete(id);
      toast.success('Subject deleted');
      load();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const typeColor = { core: 'badge-blue', elective: 'badge-green', lab: 'badge-yellow', activity: 'badge-gray' };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Subjects</h1>
          <p className="text-gray-500 text-sm">Manage curriculum subjects</p>
        </div>
        {isAdmin && (
          <button onClick={() => setModal({ type: 'add' })} className="btn-primary flex items-center gap-2 w-fit">
            <Plus className="w-4 h-4" />Add Subject
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {subjects.length === 0 ? (
            <div className="col-span-3 text-center py-16 text-gray-400">
              <BookOpen className="w-16 h-16 mx-auto mb-3 opacity-50" />
              <p>No subjects found</p>
            </div>
          ) : subjects.map(s => (
            <div key={s._id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-blue-600" />
                </div>
                <span className={typeColor[s.type] || 'badge-gray'}>{s.type}</span>
              </div>
              <h3 className="text-base font-bold text-gray-800">{s.name}</h3>
              <p className="text-xs font-mono text-gray-500 mt-1">{s.code}</p>
              {s.description && <p className="text-sm text-gray-500 mt-2 line-clamp-2">{s.description}</p>}
              <div className="flex items-center justify-between mt-3 text-sm text-gray-600">
                <span>Credit Hours: <strong>{s.creditHours}</strong></span>
                <span className="text-xs">{s.teacher ? `${s.teacher.firstName} ${s.teacher.lastName}` : 'No teacher'}</span>
              </div>
              {isAdmin && (
                <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                  <button onClick={() => setModal({ type: 'edit', subject: s })} className="flex-1 btn-secondary text-xs py-1.5 flex items-center justify-center gap-1">
                    <Edit2 className="w-3.5 h-3.5" />Edit
                  </button>
                  <button onClick={() => handleDelete(s._id)} className="flex-1 btn-danger text-xs py-1.5 flex items-center justify-center gap-1">
                    <Trash2 className="w-3.5 h-3.5" />Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {modal && (
        <SubjectModal
          subject={modal.type === 'edit' ? modal.subject : null}
          teachers={teachers}
          onClose={() => setModal(null)}
          onSave={() => { setModal(null); load(); }}
        />
      )}
    </div>
  );
};

export default Subjects;
