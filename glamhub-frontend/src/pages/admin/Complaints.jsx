import { useState, useEffect } from 'react';
import { apiService } from '../../services/api';

const Complaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [filterStatus, setFilterStatus] = useState('NEW');
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [replying, setReplying] = useState(false);

  useEffect(() => {
    fetchComplaints();
  }, [filterStatus]);

  const fetchComplaints = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filterStatus !== 'ALL') params.status = filterStatus;

      const response = await apiService.getComplaints(params);
      setComplaints(response.data);
    } catch (error) {
      console.error('Error fetching complaints:', error);
      setError('Failed to fetch complaints. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const replyToComplaint = async (id) => {
    if (!replyText.trim()) {
      setError('Reply cannot be empty.');
      return;
    }
    setReplying(true);
    setError('');
    try {
      await apiService.replyComplaint(id, replyText.trim());
      setSelectedComplaint(null);
      setReplyText('');
      fetchComplaints();
    } catch (error) {
      console.error('Error replying to complaint:', error);
      setError('Failed to send reply. Please try again.');
    } finally {
      setReplying(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Complaints Management</h1>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="ALL">All</option>
          <option value="NEW">New</option>
          <option value="REPLIED">Replied</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Details</th>
              <th>Status</th>
              <th>Date</th>
              <th>Reply</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {complaints.map((complaint) => (
              <tr key={complaint.id}>
                <td>{complaint.id}</td>
                <td>{complaint.details}</td>
                <td>
                  <span
                    className={`status-badge ${complaint.status.toLowerCase()}`}
                  >
                    {complaint.status}
                  </span>
                </td>
                <td>{new Date(complaint.created_at).toLocaleDateString()}</td>
                <td>{complaint.reply || 'No reply yet'}</td>
                <td className="action-cell">
                  {complaint.status === 'NEW' && (
                    <button
                      className="btn"
                      onClick={() => setSelectedComplaint(complaint)}
                    >
                      Reply
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {complaints.length === 0 && (
          <div className="text-center mt-3">
            <p>No complaints found with the selected status.</p>
          </div>
        )}
      </div>

      {selectedComplaint && (
        <div className="form-container">
          <h3>Reply to Complaint #{selectedComplaint.id}</h3>
          <p>
            <strong>Complaint:</strong> {selectedComplaint.details}
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              replyToComplaint(selectedComplaint.id);
            }}
          >
            <div className="form-group">
              <label>Your Reply</label>
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                required
                rows={4}
                placeholder="Enter your response to the complaint..."
              />
            </div>
            <div className="form-group">
              <button className="btn" type="submit" disabled={replying}>
                {replying ? 'Sending...' : 'Send Reply'}
              </button>
              <button
                className="btn btn-secondary"
                type="button"
                onClick={() => setSelectedComplaint(null)}
                disabled={replying}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Complaints;
