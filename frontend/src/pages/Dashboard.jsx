import React, { useState, useEffect } from 'react';
import { dashboardAPI, studentAPI, feeAPI } from '../utils/api';
import { Users, GraduationCap, School, DollarSign, TrendingUp, UserCheck, UserX, Clock, ArrowUpRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const StatCard = ({ title, value, icon: Icon, color, sub, trend }) => (
  <div className="card hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <p className="text-3xl font-bold text-gray-900 mt-1">{value ?? '—'}</p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      </div>
      <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
    {trend && (
      <div className="flex items-center gap-1 mt-3 text-green-600 text-xs font-medium">
        <ArrowUpRight className="w-3 h-3" /><span>{trend}</span>
      </div>
    )}
  </div>
);

const COLORS = ['#3b82f6', '#ef4444', '#f59e0b', '#10b981'];

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await dashboardAPI.getStats();
        setStats(res.data.data);
      } catch (e) {
        console.error('Failed to load stats');
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  const attendanceData = [
    { name: 'Present', value: stats?.todayAttendance?.present || 0 },
    { name: 'Absent', value: stats?.todayAttendance?.absent || 0 },
    { name: 'Late', value: stats?.todayAttendance?.late || 0 },
  ];

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const feeChartData = stats?.monthlyFees?.map(f => ({
    month: monthNames[f._id.month - 1],
    collected: f.collected,
    total: f.total
  })) || [];

  const totalFeeRevenue = stats?.collectedRevenue || 0;
  const pendingFees = (stats?.totalRevenue || 0) - totalFeeRevenue;

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-500 text-sm mt-1">Academic Year 2024-25 | Last updated just now</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard title="Total Students" value={stats?.totalStudents} icon={Users} color="bg-blue-600" sub="Active students" trend="+5 this month" />
        <StatCard title="Total Teachers" value={stats?.totalTeachers} icon={GraduationCap} color="bg-purple-600" sub="Active staff" />
        <StatCard title="Total Classes" value={stats?.totalClasses} icon={School} color="bg-green-600" sub="Active classes" />
        <StatCard title="Fee Collected" value={`₹${(totalFeeRevenue / 1000).toFixed(0)}K`} icon={DollarSign} color="bg-orange-600" sub={`₹${(pendingFees / 1000).toFixed(0)}K pending`} />
      </div>

      {/* Attendance Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
              <UserCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-green-800">{stats?.todayAttendance?.present || 0}</p>
              <p className="text-xs text-green-600 font-medium">Present Today</p>
            </div>
          </div>
        </div>
        <div className="card bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center">
              <UserX className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-red-800">{stats?.todayAttendance?.absent || 0}</p>
              <p className="text-xs text-red-600 font-medium">Absent Today</p>
            </div>
          </div>
        </div>
        <div className="card bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-yellow-800">{stats?.todayAttendance?.late || 0}</p>
              <p className="text-xs text-yellow-600 font-medium">Late Today</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Fee Collection Chart */}
        <div className="card lg:col-span-2">
          <h3 className="text-base font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-600" /> Fee Collection Trend
          </h3>
          {feeChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={feeChartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                <Bar dataKey="collected" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Collected" />
                <Bar dataKey="total" fill="#e5e7eb" radius={[4, 4, 0, 0]} name="Total" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-gray-400">
              <p>No fee data available</p>
            </div>
          )}
        </div>

        {/* Attendance Pie */}
        <div className="card">
          <h3 className="text-base font-semibold text-gray-800 mb-4">Today's Attendance</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={attendanceData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {attendanceData.map((entry, index) => (
                  <Cell key={index} fill={COLORS[index]} />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Students */}
        <div className="card">
          <h3 className="text-base font-semibold text-gray-800 mb-4">Recent Students</h3>
          <div className="space-y-3">
            {stats?.recentStudents?.length > 0 ? stats.recentStudents.map(s => (
              <div key={s._id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-xs font-bold text-blue-600">{s.firstName?.charAt(0)}</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{s.firstName} {s.lastName}</p>
                    <p className="text-xs text-gray-500">{s.studentId}</p>
                  </div>
                </div>
                <span className="badge-green">{s.status}</span>
              </div>
            )) : <p className="text-gray-400 text-sm text-center py-4">No students yet</p>}
          </div>
        </div>

        {/* Recent Fees */}
        <div className="card">
          <h3 className="text-base font-semibold text-gray-800 mb-4">Recent Fee Transactions</h3>
          <div className="space-y-3">
            {stats?.recentFees?.length > 0 ? stats.recentFees.map(f => (
              <div key={f._id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-800">{f.student?.firstName} {f.student?.lastName}</p>
                  <p className="text-xs text-gray-500 capitalize">{f.feeType} fee</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-800">₹{f.amount?.toLocaleString()}</p>
                  <span className={`text-xs font-medium ${f.status === 'paid' ? 'text-green-600' : f.status === 'overdue' ? 'text-red-600' : 'text-yellow-600'}`}>
                    {f.status}
                  </span>
                </div>
              </div>
            )) : <p className="text-gray-400 text-sm text-center py-4">No fee records yet</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
