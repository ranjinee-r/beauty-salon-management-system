import { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const BranchDashboard = () => {
  const [stats, setStats] = useState({
    staffCount: 0,
    pendingBookings: 0,
    activeAssignments: 0,
    todayAttendance: 0
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [staffRes, bookingsRes, assignmentsRes, attendanceRes] = await Promise.all([
          apiService.getStaff(),
          apiService.getBookings({ branch: user.branch?.id, status: 'PENDING' }),
          apiService.getAssignments({ status: 'PENDING' }),
          apiService.getAttendance({ date: new Date().toISOString().split('T')[0] })
        ]);
        
        setStats({
          staffCount: staffRes.data.length,
          pendingBookings: bookingsRes.data.length,
          activeAssignments: assignmentsRes.data.length,
          todayAttendance: attendanceRes.data.length
        });
        
        setRecentBookings(bookingsRes.data.slice(0, 5));
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [user]);

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Branch Dashboard</h1>
        <p>Manage your branch operations</p>
      </div>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Staff Members</h3>
          <p>{stats.staffCount}</p>
        </div>
        
        <div className="stat-card">
          <h3>Pending Bookings</h3>
          <p>{stats.pendingBookings}</p>
        </div>
        
        <div className="stat-card">
          <h3>Active Assignments</h3>
          <p>{stats.activeAssignments}</p>
        </div>
        
        <div className="stat-card">
          <h3>Today's Attendance</h3>
          <p>{stats.todayAttendance}</p>
        </div>
      </div>
      
      <div className="table-container">
        <h3 className="mb-2">Recent Bookings</h3>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Date & Time</th>
              <th>Service</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {recentBookings.map(booking => (
              <tr key={booking.id}>
                <td>{booking.id}</td>
                <td>{booking.name}</td>
                <td>{new Date(booking.date).toLocaleDateString()} {booking.time}</td>
                <td>{booking.details}</td>
                <td>
                  <span className={`status-badge ${booking.status.toLowerCase()}`}>
                    {booking.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BranchDashboard;