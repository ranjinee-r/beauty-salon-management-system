import { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const StaffDashboard = () => {
  const [assignments, setAssignments] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line
  }, []);

  const fetchData = async () => {
    try {
      const [assignmentsRes, attendanceRes] = await Promise.all([
        apiService.getAssignments({ staff: user.staff_profile?.id }),
        apiService.getAttendance({ staff: user.staff_profile?.id })
      ]);

      setAssignments(assignmentsRes.data);
      setAttendance(attendanceRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateAssignmentStatus = async (id, status) => {
    try {
      const res = await apiService.updateAssignmentStatus(id, status);
      console.log('Update response:', res.data);
      fetchData(); // refresh data after update
    } catch (error) {
      console.error(
        'Error updating assignment:',
        error.response?.data || error.message
      );
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Staff Dashboard</h1>
        <p>
          Welcome, {user.first_name} {user.last_name}
        </p>
      </div>

      {/* Stat Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Pending Assignments</h3>
          <p>{assignments.filter((a) => a.status === 'PENDING').length}</p>
        </div>

        <div className="stat-card">
          <h3>In Progress</h3>
          <p>{assignments.filter((a) => a.status === 'IN_PROGRESS').length}</p>
        </div>

        <div className="stat-card">
          <h3>Completed</h3>
          <p>{assignments.filter((a) => a.status === 'DONE').length}</p>
        </div>

        <div className="stat-card">
          <h3>Attendance Days</h3>
          <p>{attendance.length}</p>
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;
