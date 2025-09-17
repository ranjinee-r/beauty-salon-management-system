import { useState, useEffect } from 'react';
import { apiService } from '../../services/api';

const Feedback = () => {
  const [feedback, setFeedback] = useState([]);
  const [filterStatus, setFilterStatus] = useState('NEW');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeedback();
  }, [filterStatus]);

  const fetchFeedback = async () => {
    try {
      const params = {};
      if (filterStatus !== 'ALL') params.status = filterStatus;
      
      const response = await apiService.getFeedback(params);
      setFeedback(response.data);
    } catch (error) {
      console.error('Error fetching feedback:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateFeedbackStatus = async (id, status) => {
    try {
      await apiService.updateFeedbackStatus(id, status);
      fetchFeedback();
    } catch (error) {
      console.error('Error updating feedback:', error);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Feedback Management</h1>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="ALL">All</option>
          <option value="NEW">New</option>
          <option value="SEEN">Seen</option>
          <option value="RESOLVED">Resolved</option>
        </select>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Rating</th>
              <th>Feedback</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {feedback.map(item => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>
                  {Array.from({length: item.rating}, (_, i) => (
                    <span key={i} style={{color: '#ffc107'}}>⭐</span>
                  ))}
                  ({item.rating}/5)
                </td>
                <td>{item.feedback}</td>
                <td>
                  <span className={`status-badge ${item.status.toLowerCase()}`}>
                    {item.status}
                  </span>
                </td>
                <td>{new Date(item.created_at).toLocaleDateString()}</td>
                <td className="action-cell">
                  {item.status === 'NEW' && (
                    <button className="btn" onClick={() => updateFeedbackStatus(item.id, 'SEEN')}>
                      Mark as Seen
                    </button>
                  )}
                  {item.status === 'SEEN' && (
                    <button className="btn" onClick={() => updateFeedbackStatus(item.id, 'RESOLVED')}>
                      Mark Resolved
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {feedback.length === 0 && (
          <div className="text-center mt-3">
            <p>No feedback found with the selected status.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Feedback;