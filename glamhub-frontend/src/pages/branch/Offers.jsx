import { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const Offers = () => {
  const [offers, setOffers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    offers: '',
    from_date: new Date().toISOString().split('T')[0],
    to_date: '',
    status: 'ACTIVE'
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchOffers();
  }, []);

  const fetchOffers = async () => {
    try {
      const response = await apiService.getOffers();
      // Filter offers for current branch
      const branchOffers = response.data.filter(o => o.branch === user.branch?.id);
      setOffers(branchOffers);
    } catch (error) {
      console.error('Error fetching offers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        branch: user.branch?.id
      };
      
      if (editingId) {
        await apiService.updateOffer(editingId, data);
      } else {
        await apiService.createOffer(data);
      }
      
      setShowForm(false);
      setFormData({
        offers: '',
        from_date: new Date().toISOString().split('T')[0],
        to_date: '',
        status: 'ACTIVE'
      });
      setEditingId(null);
      fetchOffers();
    } catch (error) {
      console.error('Error saving offer:', error);
    }
  };

  const handleEdit = (offer) => {
    setFormData({
      offers: offer.offers,
      from_date: offer.from_date,
      to_date: offer.to_date,
      status: offer.status
    });
    setEditingId(offer.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this offer?')) {
      try {
        await apiService.deleteOffer(id);
        fetchOffers();
      } catch (error) {
        console.error('Error deleting offer:', error);
      }
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    try {
      await apiService.updateOffer(id, {
        status: currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
      });
      fetchOffers();
    } catch (error) {
      console.error('Error updating offer status:', error);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Offers Management</h1>
        <button className="btn" onClick={() => setShowForm(true)}>Create Offer</button>
      </div>

      {showForm && (
        <div className="form-container">
          <h3>{editingId ? 'Edit Offer' : 'Create New Offer'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Offer Details</label>
              <textarea
                value={formData.offers}
                onChange={(e) => setFormData({...formData, offers: e.target.value})}
                required
                placeholder="Describe the offer details"
              />
            </div>
            <div className="form-group">
              <label>From Date</label>
              <input
                type="date"
                value={formData.from_date}
                onChange={(e) => setFormData({...formData, from_date: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label>To Date</label>
              <input
                type="date"
                value={formData.to_date}
                onChange={(e) => setFormData({...formData, to_date: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value})}
                required
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
            <div className="form-group">
              <button type="submit" className="btn">Save</button>
              <button type="button" className="btn btn-secondary" onClick={() => {
                setShowForm(false);
                setEditingId(null);
                setFormData({
                  offers: '',
                  from_date: new Date().toISOString().split('T')[0],
                  to_date: '',
                  status: 'ACTIVE'
                });
              }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card-grid">
        {offers.map(offer => (
          <div key={offer.id} className="card">
            <div className="card-header">
              <h3>Offer #{offer.id}</h3>
              <span className={`status-badge ${offer.status.toLowerCase()}`}>
                {offer.status}
              </span>
            </div>
            <div className="card-body">
              <p>{offer.offers}</p>
              <p><strong>Valid from:</strong> {new Date(offer.from_date).toLocaleDateString()}</p>
              <p><strong>Valid to:</strong> {new Date(offer.to_date).toLocaleDateString()}</p>
              <div className="action-cell mt-2">
                <button className="btn" onClick={() => handleEdit(offer)}>Edit</button>
                <button 
                  className={`btn ${offer.status === 'ACTIVE' ? 'btn-secondary' : 'btn'}`}
                  onClick={() => toggleStatus(offer.id, offer.status)}
                >
                  {offer.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                </button>
                <button className="btn btn-danger" onClick={() => handleDelete(offer.id)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Offers;