import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout/Layout';
import { Login } from './pages/Login';
import { Landing } from './pages/Landing';
import { Dashboard } from './pages/Dashboard';
import { Employees } from './pages/Employees';
import { EmployeeProfilePage } from './pages/EmployeeProfile';
import { DigitalPersonnelFiles } from './pages/DigitalPersonnelFiles';
import { Attendance } from './pages/Attendance';
import { Leave } from './pages/Leave';
import { Payroll } from './pages/Payroll';
import { Overtime } from './pages/Overtime';
import { Reports } from './pages/Reports';
import { Recruitment } from './pages/Recruitment';
import { Training } from './pages/Training';
import { Performance } from './pages/Performance';
import { Lifecycle } from './pages/Lifecycle';
import { UserManagement } from './pages/UserManagement';
import { ExpatriateManagement } from './pages/ExpatriateManagement';
import { BiometricDevices } from './pages/BiometricDevices';
import { DrivingLicences } from './pages/DrivingLicences';
import { CouncilAssets } from './pages/CouncilAssets';
import { Departments } from './pages/Departments';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/app/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="employees" element={<Employees />} />
            <Route path="employees/new" element={<EmployeeProfilePage />} />
            <Route path="employees/:id" element={<EmployeeProfilePage isEditing={true} />} />
            <Route path="personnel-files" element={<DigitalPersonnelFiles />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="leave" element={<Leave />} />
            <Route path="payroll" element={<Payroll />} />
            <Route path="overtime" element={<Overtime />} />
            <Route path="reports" element={<Reports />} />
            <Route path="recruitment" element={<Recruitment />} />
            <Route path="training" element={<Training />} />
            <Route path="performance" element={<Performance />} />
            <Route path="lifecycle" element={<Lifecycle />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="expatriate" element={<ExpatriateManagement />} />
            <Route path="biometric-devices" element={<BiometricDevices />} />
            <Route path="driving-licences" element={<DrivingLicences />} />
            <Route path="council-assets" element={<CouncilAssets />} />
            <Route path="departments" element={<Departments />} />
            <Route path="settings" element={<div className="p-4">Settings Module - Coming Soon</div>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
