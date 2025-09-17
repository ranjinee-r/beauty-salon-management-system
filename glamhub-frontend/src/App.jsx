import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Register from './pages/Register';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import Branches from './pages/admin/Branches';
import Staff from './pages/admin/Staff';
import Attendance from './pages/admin/Attendance';
import Feedback from './pages/admin/Feedback';
import Complaints from './pages/admin/Complaints';

// Branch Pages
import BranchDashboard from './pages/branch/BranchDashboard';
import StaffManagement from './pages/branch/StaffManagement';
import AttendanceManagement from './pages/branch/AttendanceManagement';
import Bookings from './pages/branch/Bookings';
import AssignWork from './pages/branch/AssignWork';
import Facilities from './pages/branch/Facilities';
import Offers from './pages/branch/Offers';

// Staff Pages
import StaffDashboard from './pages/staff/StaffDashboard';
import MyAttendance from './pages/staff/MyAttendance';
import MyAssignments from './pages/staff/MyAssignments';

import PublicDashboard from './pages/customer/CustomerDashboard';
import PublicFacilities from './pages/customer/CustomerFacilities';
import PublicOffers from './pages/customer/CustomerOffers';
import Booking from './pages/customer/CustomerBooking';
import PublicFeedback from './pages/customer/CustomerFeedback';
import PublicComplaints from './pages/customer/CustomerComplaints';

const getDashboardPath = (usertype) => {
  if (!usertype) return '/login';
  switch (usertype.toUpperCase()) {
    case 'ADMIN':
      return '/admin/dashboard';
    case 'BRANCH':
      return '/branch/dashboard';
    case 'STAFF':
      return '/staff/dashboard';
    case 'PUBLIC':
      return '/customer/dashboard';
    default:
      return '/login';
  }
};

const AppContent = () => {
  const { user } = useAuth();
  
  return (
    <Layout>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={
            !user ? <Login /> : <Navigate to={getDashboardPath(user.usertype)} />
          }
        />
        <Route
          path="/register"
          element={
            !user ? <Register /> : <Navigate to={getDashboardPath(user.usertype)} />
          }
        />

        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={<PrivateRoute allowedRoles={['ADMIN']}><AdminDashboard /></PrivateRoute>} />
        <Route path="/admin/branches" element={<PrivateRoute allowedRoles={['ADMIN']}><Branches /></PrivateRoute>} />
        <Route path="/admin/staff" element={<PrivateRoute allowedRoles={['ADMIN']}><Staff /></PrivateRoute>} />
        <Route path="/admin/attendance" element={<PrivateRoute allowedRoles={['ADMIN']}><Attendance /></PrivateRoute>} />
        <Route path="/admin/feedback" element={<PrivateRoute allowedRoles={['ADMIN']}><Feedback /></PrivateRoute>} />
        <Route path="/admin/complaints" element={<PrivateRoute allowedRoles={['ADMIN']}><Complaints /></PrivateRoute>} />

        {/* Branch Routes */}
        <Route path="/branch/dashboard" element={<PrivateRoute allowedRoles={['BRANCH']}><BranchDashboard /></PrivateRoute>} />
        <Route path="/branch/staff" element={<PrivateRoute allowedRoles={['BRANCH']}><StaffManagement /></PrivateRoute>} />
        <Route path="/branch/attendance" element={<PrivateRoute allowedRoles={['BRANCH']}><AttendanceManagement /></PrivateRoute>} />
        <Route path="/branch/bookings" element={<PrivateRoute allowedRoles={['BRANCH']}><Bookings /></PrivateRoute>} />
        <Route path="/branch/assignwork" element={<PrivateRoute allowedRoles={['BRANCH']}><AssignWork /></PrivateRoute>} />
        <Route path="/branch/facilities" element={<PrivateRoute allowedRoles={['BRANCH']}><Facilities /></PrivateRoute>} />
        <Route path="/branch/offers" element={<PrivateRoute allowedRoles={['BRANCH']}><Offers /></PrivateRoute>} />

        {/* Staff Routes */}
        <Route path="/staff/dashboard" element={<PrivateRoute allowedRoles={['STAFF']}><StaffDashboard /></PrivateRoute>} />
        <Route path="/staff/attendance" element={<PrivateRoute allowedRoles={['STAFF']}><MyAttendance /></PrivateRoute>} />
        <Route path="/staff/assignments" element={<PrivateRoute allowedRoles={['STAFF']}><MyAssignments /></PrivateRoute>} />

        {/* Public User Routes */}
        <Route path="/customer/dashboard" element={<PrivateRoute allowedRoles={['PUBLIC']}><PublicDashboard /></PrivateRoute>} />
        <Route path="/customer/facilities" element={<PrivateRoute allowedRoles={['PUBLIC']}><PublicFacilities /></PrivateRoute>} />
        <Route path="/customer/offers" element={<PrivateRoute allowedRoles={['PUBLIC']}><PublicOffers /></PrivateRoute>} />
        <Route path="/customer/booking" element={<PrivateRoute allowedRoles={['PUBLIC']}><Booking /></PrivateRoute>} />
        <Route path="/customer/feedback" element={<PrivateRoute allowedRoles={['PUBLIC']}><PublicFeedback /></PrivateRoute>} />
        <Route path="/customer/complaints" element={<PrivateRoute allowedRoles={['PUBLIC']}><PublicComplaints /></PrivateRoute>} />

        {/* Default Route */}
        <Route path="/" element={<Navigate to="/login" />} />
        {/* 404 Route */}
        <Route path="*" element={<div>Page not found</div>} />
      </Routes>
    </Layout>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;