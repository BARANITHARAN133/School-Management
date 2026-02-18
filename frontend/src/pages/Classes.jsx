import React, { useState, useEffect } from 'react';
import { classAPI, teacherAPI, subjectAPI } from '../utils/api';
import { Plus, Edit2, Trash2, X, Loader2, School, Users } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const ClassModal = ({ cls, teachers, subjects, onClose, onSave }) => {
  const [form, setForm] = useState(cls ? {
    ...cls,
    classTeacher: cls.classTeacher?._id || cls.classTeacher || '',
    subjects: cls.subjects?.map(s => s._id || s) || []
  } : { name: '', section: 'A', grade: '1', classTeacher: '', room: '', capacity: 40, subjects: [], academicYear: '2024-25' });
  const [loading, setLoading] = useState(false);

  const toggleSubject = (id) => {
    setForm(p => ({
      ...p,
      subjects: p.subjects.includes(id) ? p.subjects.filter(s => s !== id) : [...p.subjects, id]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (cls?._id) { await classAPI.update(cls._id, form); toast.success('Class updated!'); }
      else { await classAPI.create(form); toast.success('Class created!'); }
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving class');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-bold text-gray-800">{cls ? 'Edit Class' : 'Add New Class'}</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Class Name *</label>
              <input className="input-field" value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))} required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Section *</label>
              <select className="input-field" value={form.section} onChange={e => setForm(p => ({...p, section: e.target.value}))}>
                {['A','B','C','D','E'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Grade *</label>
              <select className="input-field" value={form.grade} onChange={e => setForm(p => ({...p, grade: e.target.value}))}>
                {Array.from({length: 12}, (_, i) => String(i + 1)).map(g => <option key={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Room</label>
              <input className="input-field" value={form.room} onChange={e => setForm(p => ({...p, room: e.target.value}))} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Capacity</label>
              <input type="number" className="input-field" value={form.capacity} onChange={e => setForm(p => ({...p, capacity: Number(e.target.value)}))} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Academic Year</label>
              <input className="input-field" value={form.academicYear} onChange={e => setForm(p => ({...p, academicYear: e.target.value}))} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Class Teacher</label>
            <select className="input-field" value={form.classTeacher} onChange={e => setForm(p => ({...p, classTeacher: e.target.value}))}>
              <option value="">Select Teacher</option>
              {teachers.map(t => <option key={t._id} value={t._id}>{t.firstName} {t.lastName}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-2">Subjects</label>
            <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto">
              {subjects.map(s => (
                <label key={s._id} className="flex items-center gap-2 text-sm p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
                  <input type="checkbox" checked={form.subjects.includes(s._id)} onChange={() => toggleSubject(s._id)} className="rounded" />
                  <span className="text-gray-700">{s.name}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {cls ? 'Update' : 'Create Class'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Classes = () => {
  const { isAdmin } = useAuth();
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [cRes, tRes, sRes] = await Promise.all([classAPI.getAll(), teacherAPI.getAll(), subjectAPI.getAll()]);
      setClasses(cRes.data.data);
      setTeachers(tRes.data.data);
      setSubjects(sRes.data.data);
    } catch (err) {
      toast.error('Failed to load classes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this class?')) return;
    try {
      await classAPI.delete(id);
      toast.success('Class deleted');
      load();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Classes</h1>
          <p className="text-gray-500 text-sm">Manage class sections and schedules</p>
        </div>
        {isAdmin && (
          <button onClick={() => setModal({ type: 'add' })} className="btn-primary flex items-center gap-2 w-fit">
            <Plus className="w-4 h-4" />Add Class
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-10 h-10 border-4 border-green-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {classes.length === 0 ? (
            <div className="col-span-3 text-center py-16 text-gray-400">
              <School className="w-16 h-16 mx-auto mb-3 opacity-50" />
              <p className="font-medium">No classes found</p>
              {isAdmin && <p className="text-sm mt-1">Click "Add Class" to get started</p>}
            </div>
          ) : classes.map(cls => (
            <div key={cls._id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">{cls.name} - Section {cls.section}</h3>
                  <p className="text-sm text-gray-500">Grade {cls.grade} | {cls.academicYear}</p>
                </div>
                <span className="badge-blue">Room {cls.room || 'N/A'}</span>
              </div>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Class Teacher:</span>
                  <span className="font-medium">{cls.classTeacher ? `${cls.classTeacher.firstName} ${cls.classTeacher.lastName}` : 'Not assigned'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Students:</span>
                  <span className="font-semibold text-blue-600">{cls.students?.length || 0} / {cls.capacity}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Subjects:</span>
                  <span className="font-medium">{cls.subjects?.length || 0} subjects</span>
                </div>
              </div>
              {/* Capacity bar */}
              <div className="mt-3">
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full transition-all" style={{ width: `${Math.min(100, ((cls.students?.length || 0) / cls.capacity) * 100)}%` }}></div>
                </div>
              </div>
              {isAdmin && (
                <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                  <button onClick={() => setModal({ type: 'edit', cls })} className="flex-1 btn-secondary text-xs py-1.5 flex items-center justify-center gap-1">
                    <Edit2 className="w-3.5 h-3.5" />Edit
                  </button>
                  <button onClick={() => handleDelete(cls._id)} className="flex-1 btn-danger text-xs py-1.5 flex items-center justify-center gap-1">
                    <Trash2 className="w-3.5 h-3.5" />Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {modal && (
        <ClassModal
          cls={modal.type === 'edit' ? modal.cls : null}
          teachers={teachers}
          subjects={subjects}
          onClose={() => setModal(null)}
          onSave={() => { setModal(null); load(); }}
        />
      )}
    </div>
  );
};

export default Classes;
