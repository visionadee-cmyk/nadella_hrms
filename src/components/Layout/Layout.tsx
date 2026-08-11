import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  House, 
  Users, 
  Calendar, 
  CurrencyDollar, 
  Clock, 
  FileText, 
  Fingerprint, 
  Car, 
  Package, 
  ChartBar, 
  User, 
  Bell, 
  Gear, 
  SignOut, 
  List,
  X,
  PersonSimpleRun,
  IdentificationCard,
  ClipboardText,
  GraduationCap,
  Buildings
} from '@phosphor-icons/react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';

export const Layout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, signOut } = useAuth();

  const navigation = [
    { name: 'Dashboard', href: '/app/dashboard', icon: <House size={24} weight="fill" /> },
    { name: 'Employees', href: '/app/employees', icon: <Users size={24} weight="fill" /> },
    { name: 'Attendance', href: '/app/attendance', icon: <Calendar size={24} weight="fill" /> },
    { name: 'Leave', href: '/app/leave', icon: <Clock size={24} weight="fill" /> },
    { name: 'Overtime', href: '/app/overtime', icon: <Clock size={24} weight="fill" /> },
    { name: 'Payroll', href: '/app/payroll', icon: <CurrencyDollar size={24} weight="fill" /> },
    { name: 'Expatriate', href: '/app/expatriate', icon: <IdentificationCard size={24} weight="fill" /> },
    { name: 'Biometric', href: '/app/biometric-devices', icon: <Fingerprint size={24} weight="fill" /> },
    { name: 'Driving Licences', href: '/app/driving-licences', icon: <Car size={24} weight="fill" /> },
    { name: 'Council Assets', href: '/app/council-assets', icon: <Package size={24} weight="fill" /> },
    { name: 'Reports', href: '/app/reports', icon: <ChartBar size={24} weight="fill" /> },
    { name: 'Recruitment', href: '/app/recruitment', icon: <User size={24} weight="fill" /> },
    { name: 'Training', href: '/app/training', icon: <GraduationCap size={24} weight="fill" /> },
    { name: 'Performance', href: '/app/performance', icon: <ClipboardText size={24} weight="fill" /> },
    { name: 'Lifecycle', href: '/app/lifecycle', icon: <PersonSimpleRun size={24} weight="fill" /> },
    { name: 'Departments', href: '/app/departments', icon: <Buildings size={24} weight="fill" /> },
  ];

  return (
    <div className="min-h-screen bg-secondary-50">
      {/* Mobile sidebar backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 left-0 w-80 bg-white shadow-xl z-50 lg:hidden"
          >
            <div className="flex flex-col h-full">
              {/* Logo */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-secondary-200">
                <div className="flex items-center space-x-3">
                  <img 
                    src="/logo.jfif" 
                    alt="Nadella Council HRMS" 
                    className="w-10 h-10 object-contain"
                  />
                  <div>
                    <h1 className="text-lg font-bold text-secondary-900">Nadella Council HRMS</h1>
                    <p className="text-xs text-secondary-600">HRMS</p>
                  </div>
                </div>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="text-secondary-600 hover:text-secondary-900"
                >
                  <X size={24} weight="regular" />
                </button>
              </div>

              {/* User info */}
              <div className="px-6 py-4 border-b border-secondary-200">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                    <User size={24} weight="regular" className="text-primary-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-secondary-900 truncate">
                      {user?.displayName || user?.email}
                    </p>
                    <p className="text-xs text-secondary-600 capitalize">
                      {user?.role?.replace('_', ' ')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Navigation */}
              <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
                {navigation.map((item) => (
                  <a
                    key={item.name}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center space-x-3 px-4 py-3 text-sm font-medium rounded-lg text-secondary-700 hover:bg-primary-50 hover:text-primary-700 transition-colors"
                  >
                    <span>{item.icon}</span>
                    <span>{item.name}</span>
                  </a>
                ))}
              </nav>

              {/* Logout */}
              <div className="px-4 py-4 border-t border-secondary-200">
                <Button
                  variant="ghost"
                  onClick={() => {
                    signOut();
                    setSidebarOpen(false);
                  }}
                  className="w-full justify-start"
                >
                  <SignOut size={20} weight="regular" className="mr-3" />
                  Sign Out
                </Button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:block lg:fixed lg:inset-y-0 lg:left-0 lg:w-80 lg:bg-white lg:shadow-xl"
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-secondary-200">
            <div className="flex items-center space-x-3">
              <img 
                src="/logo.jfif" 
                alt="Nadella Council HRMS" 
                className="w-10 h-10 object-contain"
              />
              <div>
                <h1 className="text-lg font-bold text-secondary-900">Nadella Council HRMS</h1>
                <p className="text-xs text-secondary-600">Human Resource Management</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-secondary-600 hover:text-secondary-900"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* User info */}
          <div className="px-6 py-4 border-b border-secondary-200">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-primary-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-secondary-900 truncate">
                  {user?.displayName || user?.email}
                </p>
                <p className="text-xs text-secondary-600 capitalize">
                  {user?.role?.replace('_', ' ')}
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
            {navigation.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="flex items-center space-x-3 px-4 py-3 text-sm font-medium rounded-lg text-secondary-700 hover:bg-primary-50 hover:text-primary-700 transition-colors"
              >
                <span>{item.icon}</span>
                <span>{item.name}</span>
              </a>
            ))}
          </nav>

          {/* Logout */}
          <div className="px-4 py-4 border-t border-secondary-200">
            <Button
              variant="ghost"
              onClick={signOut}
              className="w-full justify-start"
            >
              <SignOut size={20} weight="regular" className="mr-3" />
              Sign Out
            </Button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-80">
        {/* Top bar */}
        <header className="bg-white shadow-sm border-b border-secondary-200">
          <div className="flex items-center justify-between px-3 py-3 sm:px-4 sm:py-4 lg:px-8">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-secondary-600 hover:text-secondary-900 p-2"
            >
              <List size={24} weight="fill" />
            </button>

            <div className="flex items-center space-x-2 sm:space-x-4">
              <button className="relative p-2 text-secondary-600 hover:text-secondary-900">
                <Bell size={20} weight="regular" className="sm:w-6 sm:h-6" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <button className="p-2 text-secondary-600 hover:text-secondary-900">
                <Gear size={20} weight="regular" className="sm:w-6 sm:h-6" />
              </button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-3 sm:p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
