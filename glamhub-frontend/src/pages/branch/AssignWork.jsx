import { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const AssignWork = () => {
  const [assignments, setAssignments] = useState([]);
  const [staff, setStaff] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    staff: '',
    booking: '',
    date: new Date().toISOString().split('T')[0]
  });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [assignmentsRes, staffRes, bookingsRes] = await Promise.all([
        apiService.getAssignments(),
        apiService.getStaff(),
        apiService.getBookings({ branch: user.branch?.id, status: 'APPROVED' })
      ]);
      
      setAssignments(assignmentsRes.data);
      setStaff(staffRes.data);
      setBookings(bookingsRes.data.filter(b => b.status === 'APPROVED'));
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiService.createAssignment(formData);
      setShowForm(false);
      setFormData({
        staff: '',
        booking: '',
        date: new Date().toISOString().split('T')[0]
      });
      fetchData();
    } catch (error) {
      console.error('Error creating assignment:', error);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Assign Work</h1>
        <button className="btn" onClick={() => setShowForm(true)}>New Assignment</button>
      </div>

      {showForm && (
        <div className="form-container">
          <h3>Create New Assignment</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Staff Member</label>
              <select
                value={formData.staff}
                onChange={(e) => setFormData({...formData, staff: e.target.value})}
                required
              >
                <option value="">Select Staff</option>
                {staff.map(s => (
                  <option key={s.id} value={s.id}>{s.fname} {s.lname}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Booking</label>
              <select
                value={formData.booking}
                onChange={(e) => setFormData({...formData, booking: e.target.value})}
                required
              >
                <option value="">Select Booking</option>
                {bookings.map(b => (
                  <option key={b.id} value={b.id}>
                    #{b.id} - {b.name} - {new Date(b.date).toLocaleDateString()} {b.time}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <button type="submit" className="btn">Assign</button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Staff</th>
              <th>Booking</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map(assignment => (
              <tr key={assignment.id}>
                <td>{assignment.id}</td>
                <td>{assignment.staff?.fname} {assignment.staff?.lname}</td>
                <td>Booking #{assignment.booking?.id} - {assignment.booking?.name}</td>
                <td>{new Date(assignment.date).toLocaleDateString()}</td>
                <td>
                  <span className={`status-badge ${assignment.status.toLowerCase()}`}>
                    {assignment.status}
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

export default AssignWork;