import { Users, Calendar, CurrencyDollar, Clock, CalendarBlank } from '@phosphor-icons/react';
import { Card, CardHeader, CardContent } from '../components/ui/Card';

export const Dashboard = () => {
  const stats = [
    { name: 'Total Employees', value: '248', icon: Users, change: '+12%', color: 'bg-blue-500' },
    { name: 'Present Today', value: '231', icon: Calendar, change: '+5%', color: 'bg-green-500' },
    { name: 'On Leave', value: '12', icon: Clock, change: '-2%', color: 'bg-yellow-500' },
    { name: 'Payroll This Month', value: 'MVR 1.2M', icon: CurrencyDollar, change: '+8%', color: 'bg-purple-500' },
  ];

  const recentActivities = [
    { id: 1, type: 'leave', message: 'Ahmed Mohamed requested annual leave', time: '2 hours ago' },
    { id: 2, type: 'attendance', message: 'Late arrival: Fatima Ali - 15 mins', time: '3 hours ago' },
    { id: 3, type: 'overtime', message: '3 overtime requests pending approval', time: '4 hours ago' },
    { id: 4, type: 'employee', message: 'New employee joined: Ibrahim Hassan', time: '1 day ago' },
  ];

  const upcomingEvents = [
    { id: 1, title: 'Contract Renewal - Ahmed Mohamed', date: '2024-07-15', type: 'contract' },
    { id: 2, title: 'Performance Review - IT Department', date: '2024-07-20', type: 'review' },
    { id: 3, title: 'Training Session - Leadership', date: '2024-07-25', type: 'training' },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-secondary-900">Dashboard</h1>
        <p className="text-secondary-600 mt-1">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((stat) => (
          <Card key={stat.name}>
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm text-secondary-600">{stat.name}</p>
                  <p className="text-xl sm:text-3xl font-bold text-secondary-900">{stat.value}</p>
                  <p className="text-xs text-green-600">{stat.change}</p>
                </div>
                <div className={`w-10 h-10 sm:w-12 sm:h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                  <stat.icon size={20} weight="regular" className="sm:w-6 sm:h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-secondary-900">Recent Activities</h2>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-3 bg-secondary-50 rounded-lg">
                  <div className="w-2 h-2 mt-2 bg-primary-600 rounded-full flex-shrink-0"></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-secondary-900">{activity.message}</p>
                    <p className="text-xs text-secondary-500">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Events */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-secondary-900">Upcoming Events</h2>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingEvents.map((event) => (
                <div key={event.id} className="flex items-center gap-3 p-3 bg-secondary-50 rounded-lg">
                  <CalendarBlank size={20} weight="regular" className="text-primary-600 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-secondary-900">{event.title}</p>
                    <p className="text-xs text-secondary-500">{event.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Attendance Overview Placeholder */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-secondary-900">Attendance Overview</h2>
        </CardHeader>
        <CardContent>
          <div className="h-48 sm:h-64 flex items-center justify-center bg-secondary-50 rounded-lg">
            <p className="text-secondary-500">Attendance chart will be displayed here</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
