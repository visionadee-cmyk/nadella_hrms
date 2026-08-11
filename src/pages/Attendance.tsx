import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { CalendarBlank, Clock, ArrowClockwise, Download, ArrowRight, ArrowLeft } from '@phosphor-icons/react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardContent } from '../components/ui/Card';
import { getAttendanceStats, getTodayAttendanceForEmployee, checkIn, checkOut, requestAttendanceAdjustment } from '../lib/attendance';
import { useAuth } from '../contexts/AuthContext';

export const Attendance = () => {
  const { user } = useAuth();
  const [todayStats, setTodayStats] = useState({
    total: 0,
    present: 0,
    absent: 0,
    late: 0,
    earlyDeparture: 0,
    onLeave: 0,
  });
  const [currentTime, setCurrentTime] = useState(new Date());
  const [attendanceToday, setAttendanceToday] = useState<any | null>(null);
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [adjustmentReason, setAdjustmentReason] = useState('');
  const [adjustmentCheckIn, setAdjustmentCheckIn] = useState('');
  const [adjustmentCheckOut, setAdjustmentCheckOut] = useState('');
  const [adjustmentSubmitting, setAdjustmentSubmitting] = useState(false);
  const [adjustmentSuccess, setAdjustmentSuccess] = useState('');

  const loadTodayStats = useCallback(async () => {
    try {
      const stats = await getAttendanceStats(new Date());
      setTodayStats(stats);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  }, []);

  const loadTodayAttendance = useCallback(async () => {
    if (!user?.employeeId) return;
    try {
      const record = await getTodayAttendanceForEmployee(user.employeeId);
      setAttendanceToday(record);
      setIsCheckedIn(Boolean(record?.checkInTime && !record?.checkOutTime));
    } catch (error) {
      console.error('Error loading today attendance:', error);
    }
  }, [user]);

  useEffect(() => {
    loadTodayStats();
    loadTodayAttendance();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, [loadTodayStats, loadTodayAttendance]);

  const handleCheckIn = async () => {
    if (!user?.employeeId) {
      alert('Employee ID not found');
      return;
    }
    
    try {
      setLoading(true);
      await checkIn(user.employeeId, 'web');
      setIsCheckedIn(true);
      await Promise.all([loadTodayStats(), loadTodayAttendance()]);
    } catch (error) {
      console.error('Error checking in:', error);
      alert('Failed to check in');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    if (!attendanceToday?.id) {
      alert('No attendance record found for today.');
      return;
    }
    try {
      setLoading(true);
      await checkOut(attendanceToday.id, 'web');
      setIsCheckedIn(false);
      await Promise.all([loadTodayStats(), loadTodayAttendance()]);
    } catch (error) {
      console.error('Error checking out:', error);
      alert('Failed to check out');
    } finally {
      setLoading(false);
    }
  };

  const submitAdjustmentRequest = async () => {
    if (!user?.employeeId) return;
    if (!adjustmentReason) {
      alert('Please provide a reason for the adjustment.');
      return;
    }

    setAdjustmentSubmitting(true);
    try {
      const adjustment: any = {
        employeeId: user.employeeId,
        date: new Date(),
        reason: adjustmentReason,
      };
      if (adjustmentCheckIn) {
        adjustment.requestedCheckIn = new Date(`${new Date().toDateString()} ${adjustmentCheckIn}`);
      }
      if (adjustmentCheckOut) {
        adjustment.requestedCheckOut = new Date(`${new Date().toDateString()} ${adjustmentCheckOut}`);
      }
      await requestAttendanceAdjustment(adjustment);
      setAdjustmentSuccess('Attendance adjustment request submitted.');
      setAdjustmentReason('');
      setAdjustmentCheckIn('');
      setAdjustmentCheckOut('');
    } catch (error) {
      console.error('Error submitting adjustment request:', error);
      alert('Failed to submit adjustment request');
    } finally {
      setAdjustmentSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900">Attendance</h1>
          <p className="text-secondary-600 mt-1">Track employee attendance</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => Promise.all([loadTodayStats(), loadTodayAttendance()])}>
            <ArrowClockwise size={20} weight="regular" className="mr-2" />
            Refresh
          </Button>
          <Button variant="secondary">
            <Download size={20} weight="regular" className="mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Current Time Card */}
      <Card className="bg-gradient-to-r from-primary-500 to-primary-600 text-white">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-primary-100 text-sm">Current Time</p>
              <p className="text-4xl font-bold mt-1">
                {currentTime.toLocaleTimeString('en-US', { 
                  hour: '2-digit', 
                  minute: '2-digit', 
                  second: '2-digit' 
                })}
              </p>
              <p className="text-primary-100 mt-1">
                {currentTime.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
            </div>
            <div className="flex gap-3 items-center">
              {!isCheckedIn ? (
                <Button
                  onClick={handleCheckIn}
                  loading={loading}
                  className="bg-white text-primary-600 hover:bg-primary-50"
                  size="lg"
                >
                  <ArrowRight size={20} weight="regular" className="mr-2" />
                  Check In
                </Button>
              ) : (
                <Button
                  onClick={handleCheckOut}
                  loading={loading}
                  className="bg-white text-primary-600 hover:bg-primary-50"
                  size="lg"
                >
                  <ArrowLeft size={20} weight="regular" className="mr-2" />
                  Check Out
                </Button>
              )}
            </div>
          </div>
          {attendanceToday && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-secondary-600">Checked In At</p>
                  <p className="text-xl font-bold text-secondary-900">
                    {attendanceToday.checkInTime ? new Date(attendanceToday.checkInTime).toLocaleTimeString() : 'N/A'}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-secondary-600">Checked Out At</p>
                  <p className="text-xl font-bold text-secondary-900">
                    {attendanceToday.checkOutTime ? new Date(attendanceToday.checkOutTime).toLocaleTimeString() : 'Pending'}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-secondary-600">Status</p>
                  <p className="text-xl font-bold text-secondary-900 capitalize">{attendanceToday.status}</p>
                </CardContent>
              </Card>
            </div>
          )}
          <Card className="mt-4">
            <CardHeader>
              <h2 className="text-lg font-semibold text-secondary-900">Attendance Adjustment Request</h2>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Requested Check-in</label>
                  <input
                    type="time"
                    value={adjustmentCheckIn}
                    onChange={(e) => setAdjustmentCheckIn(e.target.value)}
                    className="w-full px-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Requested Check-out</label>
                  <input
                    type="time"
                    value={adjustmentCheckOut}
                    onChange={(e) => setAdjustmentCheckOut(e.target.value)}
                    className="w-full px-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Reason</label>
                  <input
                    type="text"
                    value={adjustmentReason}
                    onChange={(e) => setAdjustmentReason(e.target.value)}
                    placeholder="Enter adjustment reason"
                    className="w-full px-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
              {adjustmentSuccess && (
                <div className="mt-4 text-sm text-green-600">{adjustmentSuccess}</div>
              )}
              <div className="mt-4">
                <Button onClick={submitAdjustmentRequest} loading={adjustmentSubmitting}>
                  Submit Attendance Adjustment
                </Button>
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Total</p>
                <p className="text-2xl font-bold text-secondary-900">{todayStats.total}</p>
              </div>
              <div className="p-2 bg-secondary-100 rounded-lg">
                <CalendarBlank size={20} weight="regular" className="text-secondary-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Present</p>
                <p className="text-2xl font-bold text-green-600">{todayStats.present}</p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <Clock size={20} weight="regular" className="text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Absent</p>
                <p className="text-2xl font-bold text-red-600">{todayStats.absent}</p>
              </div>
              <div className="p-2 bg-red-100 rounded-lg">
                <Clock size={20} weight="regular" className="text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Late</p>
                <p className="text-2xl font-bold text-yellow-600">{todayStats.late}</p>
              </div>
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock size={20} weight="regular" className="text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">On Leave</p>
                <p className="text-2xl font-bold text-blue-600">{todayStats.onLeave}</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <CalendarBlank size={20} weight="regular" className="text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-secondary-900">Today's Activity</h2>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { name: 'Ahmed Mohamed', time: '08:45 AM', status: 'present', method: 'Biometric' },
              { name: 'Fatima Ali', time: '09:15 AM', status: 'late', method: 'Web' },
              { name: 'Ibrahim Hassan', time: '08:30 AM', status: 'present', method: 'Mobile' },
              { name: 'Aisha Ahmed', time: '08:55 AM', status: 'present', method: 'Biometric' },
            ].map((activity, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center justify-between p-4 bg-secondary-50 rounded-lg"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-primary-600 font-medium">
                      {activity.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-secondary-900">{activity.name}</p>
                    <p className="text-sm text-secondary-600">{activity.method} Check-in</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-secondary-900">{activity.time}</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    activity.status === 'present' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {activity.status}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
