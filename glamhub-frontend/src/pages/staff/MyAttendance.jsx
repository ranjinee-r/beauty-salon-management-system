import { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const MyAttendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [filterMonth, setFilterMonth] = useState(new Date().toISOString().slice(0, 7));
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchAttendance();
  }, [filterMonth]);

  const fetchAttendance = async () => {
    try {
      const response = await apiService.getAttendance({ 
        staff: user.staff_profile?.id,
        month: filterMonth
      });
      setAttendance(response.data);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const getWorkingHours = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return 'N/A';
    
    const inTime = new Date(checkIn);
    const outTime = new Date(checkOut);
    const diffMs = outTime - inTime;
    const diffHrs = Math.floor((diffMs % 86400000) / 3600000);
    const diffMins = Math.round(((diffMs % 86400000) % 3600000) / 60000);
    
    return `${diffHrs}h ${diffMins}m`;
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>My Attendance</h1>
        <input 
          type="month" 
          value={filterMonth} 
          onChange={(e) => setFilterMonth(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Check-in</th>
              <th>Check-out</th>
              <th>Status</th>
              <th>Working Hours</th>
            </tr>
          </thead>
          <tbody>
            {attendance.map(record => (
              <tr key={record.id}>
                <td>{new Date(record.date_time_in).toLocaleDateString()}</td>
                <td>{new Date(record.date_time_in).toLocaleTimeString()}</td>
                <td>{record.date_time_out ? new Date(record.date_time_out).toLocaleTimeString() : 'Not checked out'}</td>
                <td>
                  <span className={`status-badge ${record.status.toLowerCase()}`}>
                    {record.status}
                  </span>
                </td>
                <td>{getWorkingHours(record.date_time_in, record.date_time_out)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {attendance.length === 0 && (
          <div className="text-center mt-3">
            <p>No attendance records found for the selected month.</p>
          </div>
        )}
      </div>
      
      <div className="stats-grid mt-4">
        <div className="stat-card">
          <h3>Total Days</h3>
          <p>{attendance.length}</p>
        </div>
        
        <div className="stat-card">
          <h3>Present Days</h3>
          <p>{attendance.filter(a => a.status === 'PRESENT').length}</p>
        </div>
        
        <div className="stat-card">
          <h3>Absent Days</h3>
          <p>{attendance.filter(a => a.status === 'ABSENT').length}</p>
        </div>
        
        <div className="stat-card">
          <h3>Leave Days</h3>
          <p>{attendance.filter(a => a.status === 'LEAVE').length}</p>
        </div>
      </div>
    </div>
  );
};

export default MyAttendance;