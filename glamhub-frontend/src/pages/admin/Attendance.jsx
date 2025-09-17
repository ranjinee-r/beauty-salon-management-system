import { useState, useEffect } from 'react';
import { apiService } from '../../services/api';


const Attendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBranches();
  }, []);

  useEffect(() => {
    if (branches.length > 0) {
      if (!selectedBranch && branches[0]) {
        setSelectedBranch(branches[0].id);
      } else {
        fetchAttendance();
      }
    }
  }, [selectedBranch, filterDate, branches]);

  const fetchBranches = async () => {
    try {
      const response = await apiService.getBranches();
      setBranches(response.data);
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  };

  const fetchAttendance = async () => {
    try {
      const params = { date: filterDate };
      if (selectedBranch) params.branch = selectedBranch;
      
      const response = await apiService.getAttendance(params);
      setAttendance(response.data);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Attendance Overview</h1>
        <div>
          <select 
            value={selectedBranch} 
            onChange={(e) => setSelectedBranch(e.target.value)}
            className="mr-2"
          >
            {branches.map(branch => (
              <option key={branch.id} value={branch.id}>{branch.branch_name}</option>
            ))}
          </select>
          <input 
            type="date" 
            value={filterDate} 
            onChange={(e) => setFilterDate(e.target.value)}
          />
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Staff</h3>
          <p>{attendance.length}</p>
        </div>
        
        <div className="stat-card">
          <h3>Present</h3>
          <p>{attendance.filter(a => a.status === 'PRESENT').length}</p>
        </div>
        
        <div className="stat-card">
          <h3>Absent</h3>
          <p>{attendance.filter(a => a.status === 'ABSENT').length}</p>
        </div>
        
        <div className="stat-card">
          <h3>On Leave</h3>
          <p>{attendance.filter(a => a.status === 'LEAVE').length}</p>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Staff Name</th>
              <th>Branch</th>
              <th>Check-in</th>
              <th>Check-out</th>
              <th>Status</th>
              <th>Working Hours</th>
            </tr>
          </thead>
          <tbody>
            {attendance.map(record => (
              <tr key={record.id}>
                <td>{record.staff?.fname} {record.staff?.lname}</td>
                <td>{branches.find(b => b.id === record.staff?.branch)?.branch_name}</td>
                <td>{record.date_time_in ? new Date(record.date_time_in).toLocaleTimeString() : 'N/A'}</td>
                <td>{record.date_time_out ? new Date(record.date_time_out).toLocaleTimeString() : 'Not checked out'}</td>
                <td>
                  <span className={`status-badge ${record.status.toLowerCase()}`}>
                    {record.status}
                  </span>
                </td>
                <td>
                  {record.date_time_in && record.date_time_out ? (
                    (() => {
                      const inTime = new Date(record.date_time_in);
                      const outTime = new Date(record.date_time_out);
                      const diffMs = outTime - inTime;
                      const diffHrs = Math.floor((diffMs % 86400000) / 3600000);
                      const diffMins = Math.round(((diffMs % 86400000) % 3600000) / 60000);
                      return `${diffHrs}h ${diffMins}m`;
                    })()
                  ) : 'N/A'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {attendance.length === 0 && (
          <div className="text-center mt-3">
            <p>No attendance records found for the selected date and branch.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Attendance;