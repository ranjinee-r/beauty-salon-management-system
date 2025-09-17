import { useState } from 'react';
import { apiService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const PublicFeedback = () => {
  const [formData, setFormData] = useState({
    feedback: '',
    rating: 5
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
      await apiService.createFeedback(formData);
      setMessage('Thank you for your feedback!');
      setFormData({
        feedback: '',
        rating: 5
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit feedback');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Provide Feedback</h1>
        <p>We value your opinion and would love to hear about your experience</p>
      </div>

      <div className="form-container">
        {message && <div className="success-message">{message}</div>}
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Rating (1-5)</label>
            <select
              value={formData.rating}
              onChange={(e) => setFormData({...formData, rating: parseInt(e.target.value)})}
              required
            >
              <option value={5}>5 ⭐ (Excellent)</option>
              <option value={4}>4 ⭐ (Very Good)</option>
              <option value={3}>3 ⭐ (Good)</option>
              <option value={2}>2 ⭐ (Fair)</option>
              <option value={1}>1 ⭐ (Poor)</option>
            </select>
          </div>
          
          <div className="form-group">
            <label>Your Feedback</label>
            <textarea
              value={formData.feedback}
              onChange={(e) => setFormData({...formData, feedback: e.target.value})}
              required
              placeholder="Please share your experience with us..."
              rows={5}
            />
          </div>
          
          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PublicFeedback;