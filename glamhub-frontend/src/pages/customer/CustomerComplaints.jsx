import { useState } from 'react';
import { apiService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const PublicComplaints = () => {
  const [formData, setFormData] = useState({
    details: ''
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      await apiService.createComplaint({
        details: formData.details,
        user: user.id // <-- send the user id
      });
      setMessage('Your complaint has been submitted successfully. We will address it shortly.');
      setFormData({
        details: ''
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit complaint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Register a Complaint</h1>
        <p>We're sorry to hear you're having issues. Please let us know how we can help.</p>
      </div>

      <div className="form-container">
        {message && <div className="success-message">{message}</div>}
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Complaint Details</label>
            <textarea
              value={formData.details}
              onChange={(e) => setFormData({...formData, details: e.target.value})}
              required
              placeholder="Please describe the issue you're facing..."
              rows={5}
            />
          </div>
          
          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PublicComplaints;