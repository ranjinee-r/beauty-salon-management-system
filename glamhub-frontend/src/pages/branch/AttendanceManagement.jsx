import { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const AttendanceManagement = () => {
  const [attendance, setAttendance] = useState([]);
  const [staff, setStaff] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    staff: '',
    date_time_in: new Date().toISOString().slice(0, 16), // yyyy-MM-ddTHH:mm (for input)
    date_time_out: '',
    status: 'PRESENT'
  });
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line
  }, [filterDate]);

  const fetchData = async () => {
    try {
      const [attendanceRes, staffRes] = await Promise.all([
        apiService.getAttendance({ date: filterDate }),
        apiService.getStaff()
      ]);
      setAttendance(attendanceRes.data);
      setStaff(staffRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        staff_id: parseInt(formData.staff, 10),  // ✅ match backend
        date_time_in: new Date(formData.date_time_in).toISOString(),
        date_time_out: formData.date_time_out
          ? new Date(formData.date_time_out).toISOString()
          : null,
        status: formData.status
      };

      await apiService.markAttendance(payload);
      setShowForm(false);
      setFormData({
        staff: '',
        date_time_in: new Date().toISOString().slice(0, 16),
        date_time_out: '',
        status: 'PRESENT'
      });
      fetchData();
    } catch (error) {
      console.error('Error marking attendance:', error.response?.data || error);
    }
  };

  const markExit = async (id, staffId) => {
    try {
      await apiService.updateAttendance(id, {
        staff: staffId,   // ensure staff is sent
        date_time_out: new Date().toISOString()
      });
      fetchData();
    } catch (error) {
      console.error('Error marking exit:', error.response?.data || error);
    }
  };


  if (loading) return <div className="loading">Loading...</div>;

  // Quick summary stats
  const presentCount = attendance.filter((a) => a.status === 'PRESENT').length;
  const absentCount = attendance.filter((a) => a.status === 'ABSENT').length;
  const leaveCount = attendance.filter((a) => a.status === 'LEAVE').length;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Attendance Management</h1>
        <div>
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="mr-2"
          />
          <button className="btn" onClick={() => setShowForm(true)}>
            Mark Attendance
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="stats-grid mt-4">
        <div className="stat-card">
          <h3>Present</h3>
          <p>{presentCount}</p>
        </div>
        <div className="stat-card">
          <h3>Absent</h3>
          <p>{absentCount}</p>
        </div>
        <div className="stat-card">
          <h3>On Leave</h3>
          <p>{leaveCount}</p>
        </div>
        <div className="stat-card">
          <h3>Total Records</h3>
          <p>{attendance.length}</p>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div className="form-container">
          <h3>Mark Attendance</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Staff Member</label>
              <select
                value={formData.staff}
                onChange={(e) =>
                  setFormData({ ...formData, staff: e.target.value })
                }
                required
              >
                <option value="">Select Staff</option>
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fname} {s.lname}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Check-in Time</label>
              <input
                type="datetime-local"
                value={formData.date_time_in}
                onChange={(e) =>
                  setFormData({ ...formData, date_time_in: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group">
              <label>Status</label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
                required
              >
                <option value="PRESENT">Present</option>
                <option value="ABSENT">Absent</option>
                <option value="LEAVE">Leave</option>
              </select>
            </div>

            <div className="form-group">
              <button type="submit" className="btn">
                Save
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="table-container mt-4">
        <table>
          <thead>
            <tr>
              <th>Staff Name</th>
              <th>Check-in</th>
              <th>Check-out</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {attendance.map((record) => (
              <tr key={record.id}>
                <td>
                  {record.staff?.fname} {record.staff?.lname}
                </td>
                <td>{new Date(record.date_time_in).toLocaleString()}</td>
                <td>
                  {record.date_time_out
                    ? new Date(record.date_time_out).toLocaleString()
                    : 'Not checked out'}
                </td>
                <td>
                  <span className={`status-badge ${record.status.toLowerCase()}`}>
                    {record.status}
                  </span>
                </td>
                <td className="action-cell">
                  {!record.date_time_out && (
                    <button
                      className="btn"
                      onClick={() => markExit(record.id, record.staff?.id)}
                    >
                      Mark Exit
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AttendanceManagement;
