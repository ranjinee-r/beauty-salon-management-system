import { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const MyAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchAssignments();
  }, [filterStatus]);

  const fetchAssignments = async () => {
    try {
      const params = { staff: user.staff_profile?.id };
      if (filterStatus !== 'ALL') params.status = filterStatus;
      
      const response = await apiService.getAssignments(params);
      setAssignments(response.data);
    } catch (error) {
      console.error('Error fetching assignments:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateAssignmentStatus = async (id, status) => {
    try {
      await apiService.updateAssignmentStatus(id, status);
      fetchAssignments();
    } catch (error) {
      console.error('Error updating assignment:', error);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>My Assignments</h1>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="ALL">All</option>
          <option value="PENDING">Pending</option>
          <option value="INPROGRESS">In Progress</option>
          <option value="DONE">Completed</option>
        </select>
      </div>

      <div className="card-grid">
        {assignments.map(assignment => (
          <div key={assignment.id} className="card">
            <div className="card-header">
              <h3>Assignment #{assignment.id}</h3>
              <span className={`status-badge ${assignment.status.toLowerCase()}`}>
                {assignment.status}
              </span>
            </div>
            <div className="card-body">
              <p><strong>Booking:</strong> #{assignment.booking?.id}</p>
              <p><strong>Customer:</strong> {assignment.booking?.name}</p>
              <p><strong>Service:</strong> {assignment.booking?.details}</p>
              <p><strong>Date:</strong> {new Date(assignment.date).toLocaleDateString()}</p>
              <p><strong>Time:</strong> {assignment.booking?.time}</p>
              
              <div className="action-cell mt-2">
                {assignment.status === 'PENDING' && (
                  <button className="btn" onClick={() => updateAssignmentStatus(assignment.id, 'INPROGRESS')}>
                    Start Work
                  </button>
                )}
                {assignment.status === 'INPROGRESS' && (
                  <button className="btn" onClick={() => updateAssignmentStatus(assignment.id, 'DONE')}>
                    Mark Complete
                  </button>
                )}
                {assignment.status === 'DONE' && (
                  <span className="status-badge done">Completed</span>
                )}
              </div>
            </div>
          </div>
        ))}
        
        {assignments.length === 0 && (
          <div className="text-center">
            <p>No assignments found.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyAssignments;