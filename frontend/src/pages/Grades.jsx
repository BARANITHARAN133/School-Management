import React, { useState, useEffect } from 'react';
import { gradeAPI, studentAPI, classAPI, subjectAPI } from '../utils/api';
import { Plus, Edit2, Trash2, X, Loader2, BarChart3, Search } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const INIT_GRADE = {
  student: '', subject: '', class: '', examType: 'unit_test', examName: '',
  totalMarks: 100, obtainedMarks: '', term: 'Term 1', academicYear: '2024-25', examDate: ''
};

const GradeModal = ({ grade, students, subjects, classes, onClose, onSave }) => {
  const [form, setForm] = useState(grade ? {
    ...grade,
    student: grade.student?._id || grade.student || '',
    subject: grade.subject?._id || grade.subject || '',
    class: grade.class?._id || grade.class || '',
    examDate: grade.examDate ? grade.examDate.split('T')[0] : ''
  } : INIT_GRADE);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (grade?._id) { await gradeAPI.update(grade._id, form); toast.success('Grade updated!'); }
      else { await gradeAPI.create(form); toast.success('Grade added!'); }
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving grade');
    } finally {
      setLoading(false);
    }
  };

  const percentage = form.totalMarks > 0 ? ((form.obtainedMarks / form.totalMarks) * 100).toFixed(1) : 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-bold text-gray-800">{grade ? 'Edit Grade' : 'Add Grade'}</h2>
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
              <label className="block text-xs font-medium text-gray-600 mb-1">Subject *</label>
              <select className="input-field" value={form.subject} onChange={e => setForm(p => ({...p, subject: e.target.value}))} required>
                <option value="">Select Subject</option>
                {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Class *</label>
              <select className="input-field" value={form.class} onChange={e => setForm(p => ({...p, class: e.target.value}))} required>
                <option value="">Select Class</option>
                {classes.map(c => <option key={c._id} value={c._id}>{c.name} {c.section}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Exam Type *</label>
              <select className="input-field" value={form.examType} onChange={e => setForm(p => ({...p, examType: e.target.value}))} required>
                <option value="unit_test">Unit Test</option><option value="midterm">Midterm</option>
                <option value="final">Final</option><option value="assignment">Assignment</option>
                <option value="practical">Practical</option><option value="quiz">Quiz</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Term</label>
              <select className="input-field" value={form.term} onChange={e => setForm(p => ({...p, term: e.target.value}))}>
                <option>Term 1</option><option>Term 2</option><option>Term 3</option><option>Annual</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Total Marks *</label>
              <input type="number" className="input-field" value={form.totalMarks} onChange={e => setForm(p => ({...p, totalMarks: Number(e.target.value)}))} required min="1" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Obtained Marks *</label>
              <input type="number" className="input-field" value={form.obtainedMarks} onChange={e => setForm(p => ({...p, obtainedMarks: Number(e.target.value)}))} required min="0" max={form.totalMarks} />
            </div>
          </div>
          {form.obtainedMarks !== '' && (
            <div className="bg-blue-50 p-3 rounded-lg text-sm">
              <span className="text-blue-700 font-medium">Percentage: {percentage}%</span>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Exam Name</label>
              <input className="input-field" value={form.examName} onChange={e => setForm(p => ({...p, examName: e.target.value}))} placeholder="Optional" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Exam Date</label>
              <input type="date" className="input-field" value={form.examDate} onChange={e => setForm(p => ({...p, examDate: e.target.value}))} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {grade ? 'Update' : 'Add Grade'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Grades = () => {
  const { isAdmin } = useAuth();
  const [grades, setGrades] = useState([]);
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [filter, setFilter] = useState({ studentId: '', classId: '', examType: '', term: '' });

  const load = async () => {
    setLoading(true);
    try {
      const [gRes, sRes, cRes, subRes] = await Promise.all([
        gradeAPI.getAll(filter),
        studentAPI.getAll({ limit: 100 }),
        classAPI.getAll(),
        subjectAPI.getAll()
      ]);
      setGrades(gRes.data.data);
      setStudents(sRes.data.data);
      setClasses(cRes.data.data);
      setSubjects(subRes.data.data);
    } catch (err) {
      toast.error('Failed to load grades');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [filter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this grade?')) return;
    try {
      await gradeAPI.delete(id);
      toast.success('Grade deleted');
      load();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const gradeColor = (g) => {
    if (!g) return 'badge-gray';
    if (['A+', 'A'].includes(g)) return 'badge-green';
    if (['B+', 'B'].includes(g)) return 'badge-blue';
    if (['C+', 'C'].includes(g)) return 'badge-yellow';
    return 'badge-red';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Grades & Results</h1>
          <p className="text-gray-500 text-sm">Manage student academic performance</p>
        </div>
        {isAdmin && (
          <button onClick={() => setModal({ type: 'add' })} className="btn-primary flex items-center gap-2 w-fit">
            <Plus className="w-4 h-4" />Add Grade
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <select className="input-field" value={filter.classId} onChange={e => setFilter(p => ({...p, classId: e.target.value}))}>
          <option value="">All Classes</option>
          {classes.map(c => <option key={c._id} value={c._id}>{c.name} {c.section}</option>)}
        </select>
        <select className="input-field" value={filter.examType} onChange={e => setFilter(p => ({...p, examType: e.target.value}))}>
          <option value="">All Exam Types</option>
          <option value="unit_test">Unit Test</option><option value="midterm">Midterm</option>
          <option value="final">Final</option><option value="assignment">Assignment</option>
          <option value="quiz">Quiz</option>
        </select>
        <select className="input-field" value={filter.term} onChange={e => setFilter(p => ({...p, term: e.target.value}))}>
          <option value="">All Terms</option>
          <option>Term 1</option><option>Term 2</option><option>Term 3</option><option>Annual</option>
        </select>
        <select className="input-field" value={filter.studentId} onChange={e => setFilter(p => ({...p, studentId: e.target.value}))}>
          <option value="">All Students</option>
          {students.map(s => <option key={s._id} value={s._id}>{s.firstName} {s.lastName}</option>)}
        </select>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="table-header">
                <th className="px-6 py-3 text-left">Student</th>
                <th className="px-6 py-3 text-left">Subject</th>
                <th className="px-6 py-3 text-left">Exam Type</th>
                <th className="px-6 py-3 text-left">Marks</th>
                <th className="px-6 py-3 text-left">%</th>
                <th className="px-6 py-3 text-left">Grade</th>
                <th className="px-6 py-3 text-left">Term</th>
                {isAdmin && <th className="px-6 py-3 text-left">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan="8" className="text-center py-12">
                  <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                </td></tr>
              ) : grades.length === 0 ? (
                <tr><td colSpan="8" className="text-center py-12 text-gray-400">
                  <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No grades found</p>
                </td></tr>
              ) : grades.map(g => {
                const pct = ((g.obtainedMarks / g.totalMarks) * 100).toFixed(1);
                return (
                  <tr key={g._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-gray-800">{g.student?.firstName} {g.student?.lastName}</p>
                      <p className="text-xs text-gray-500">{g.student?.studentId}</p>
                    </td>
                    <td className="px-6 py-4 text-gray-700">{g.subject?.name}</td>
                    <td className="px-6 py-4 text-gray-600 capitalize">{g.examType?.replace('_', ' ')}</td>
                    <td className="px-6 py-4 text-gray-700 font-medium">{g.obtainedMarks}/{g.totalMarks}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-gray-100 rounded-full h-1.5">
                          <div className={`h-1.5 rounded-full ${pct >= 75 ? 'bg-green-500' : pct >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${pct}%` }}></div>
                        </div>
                        <span className="text-xs font-medium text-gray-700">{pct}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={gradeColor(g.grade)}>{g.grade}</span>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{g.term}</td>
                    {isAdmin && (
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => setModal({ type: 'edit', grade: g })} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(g._id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <GradeModal
          grade={modal.type === 'edit' ? modal.grade : null}
          students={students}
          subjects={subjects}
          classes={classes}
          onClose={() => setModal(null)}
          onSave={() => { setModal(null); load(); }}
        />
      )}
    </div>
  );
};

export default Grades;
