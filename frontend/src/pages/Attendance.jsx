import React, { useState, useEffect } from 'react';
import { attendanceAPI, classAPI, studentAPI } from '../utils/api';
import { ClipboardCheck, Check, X, Clock, AlertCircle, Save, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';

const Attendance = () => {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState({});
  const [existingAttendance, setExistingAttendance] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    classAPI.getAll().then(res => setClasses(res.data.data)).catch(console.error);
  }, []);

  useEffect(() => {
    if (!selectedClass) { setStudents([]); return; }
    const cls = classes.find(c => c._id === selectedClass);
    if (cls?.students) {
      setStudents(cls.students);
      // Load existing attendance
      attendanceAPI.getAll({ classId: selectedClass, date: selectedDate }).then(res => {
        const existing = res.data.data;
        setExistingAttendance(existing);
        const map = {};
        existing.forEach(a => { map[a.student._id || a.student] = a.status; });
        // Pre-fill unset students as 'present'
        const initialMap = {};
        cls.students.forEach(s => {
          initialMap[s._id] = map[s._id] || 'present';
        });
        setAttendance(initialMap);
      }).catch(console.error);
    }
  }, [selectedClass, selectedDate, classes]);

  const markAll = (status) => {
    const newMap = {};
    students.forEach(s => { newMap[s._id] = status; });
    setAttendance(newMap);
  };

  const handleSave = async () => {
    if (!selectedClass || students.length === 0) return;
    setSaving(true);
    try {
      const attendanceData = students.map(s => ({
        studentId: s._id,
        status: attendance[s._id] || 'present',
        remarks: ''
      }));
      await attendanceAPI.mark({ classId: selectedClass, date: selectedDate, attendanceData });
      toast.success(`Attendance saved for ${students.length} students!`);
    } catch (err) {
      toast.error('Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  const statusConfig = {
    present: { label: 'Present', icon: Check, color: 'bg-green-100 text-green-700 border-green-300', selected: 'bg-green-500 text-white border-green-500' },
    absent: { label: 'Absent', icon: X, color: 'bg-red-100 text-red-700 border-red-300', selected: 'bg-red-500 text-white border-red-500' },
    late: { label: 'Late', icon: Clock, color: 'bg-yellow-100 text-yellow-700 border-yellow-300', selected: 'bg-yellow-500 text-white border-yellow-500' },
    excused: { label: 'Excused', icon: AlertCircle, color: 'bg-blue-100 text-blue-700 border-blue-300', selected: 'bg-blue-500 text-white border-blue-500' },
  };

  const counts = Object.values(attendance).reduce((acc, s) => {
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Attendance</h1>
        <p className="text-gray-500 text-sm">Track daily student attendance</p>
      </div>

      {/* Controls */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-600 mb-1">Select Class</label>
            <select className="input-field" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
              <option value="">Choose a class...</option>
              {classes.map(c => <option key={c._id} value={c._id}>{c.name} - Section {c.section} (Grade {c.grade})</option>)}
            </select>
          </div>
          <div className="sm:w-48">
            <label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
            <input type="date" className="input-field" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} max={new Date().toISOString().split('T')[0]} />
          </div>
        </div>
      </div>

      {selectedClass && students.length > 0 && (
        <>
          {/* Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {Object.entries(statusConfig).map(([key, cfg]) => {
              const Icon = cfg.icon;
              return (
                <div key={key} className="card p-4 text-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-2 ${cfg.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="text-2xl font-bold text-gray-800">{counts[key] || 0}</p>
                  <p className="text-xs text-gray-500">{cfg.label}</p>
                </div>
              );
            })}
          </div>

          {/* Quick Mark Buttons */}
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-sm font-medium text-gray-600">Mark All:</span>
            {Object.entries(statusConfig).map(([key, cfg]) => (
              <button key={key} onClick={() => markAll(key)} className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${cfg.color}`}>
                {cfg.label}
              </button>
            ))}
          </div>

          {/* Student List */}
          <div className="card p-0 overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 text-blue-600" />
                {classes.find(c => c._id === selectedClass)?.name} - {students.length} Students
              </h3>
              <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2 text-sm py-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {saving ? 'Saving...' : 'Save Attendance'}
              </button>
            </div>
            <div className="divide-y divide-gray-50">
              {students.map((student, idx) => {
                const currentStatus = attendance[student._id] || 'present';
                return (
                  <div key={student._id} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-gray-400 w-8">{idx + 1}</span>
                      <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-bold text-blue-600">{student.firstName?.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{student.firstName} {student.lastName}</p>
                        <p className="text-xs text-gray-500">{student.studentId}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {Object.entries(statusConfig).map(([key, cfg]) => {
                        const Icon = cfg.icon;
                        const isSelected = currentStatus === key;
                        return (
                          <button
                            key={key}
                            onClick={() => setAttendance(p => ({ ...p, [student._id]: key }))}
                            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-all ${isSelected ? cfg.selected : 'bg-white text-gray-500 border-gray-200 hover:' + cfg.color}`}
                          >
                            <span className="flex items-center gap-1">
                              <Icon className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">{cfg.label}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="p-4 border-t bg-gray-50">
              <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2 w-full justify-center">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {saving ? 'Saving Attendance...' : 'Save All Attendance'}
              </button>
            </div>
          </div>
        </>
      )}

      {selectedClass && students.length === 0 && (
        <div className="card text-center py-16 text-gray-400">
          <ClipboardCheck className="w-16 h-16 mx-auto mb-3 opacity-50" />
          <p className="font-medium">No students in this class</p>
          <p className="text-sm mt-1">Add students to this class first</p>
        </div>
      )}

      {!selectedClass && (
        <div className="card text-center py-16 text-gray-400">
          <ClipboardCheck className="w-16 h-16 mx-auto mb-3 opacity-50" />
          <p className="font-medium">Select a class to mark attendance</p>
        </div>
      )}
    </div>
  );
};

export default Attendance;
