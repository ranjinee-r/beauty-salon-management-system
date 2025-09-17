import { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const Facilities = () => {
  const [facilities, setFacilities] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    facilities: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchFacilities();
  }, []);

  const fetchFacilities = async () => {
    try {
      const response = await apiService.getFacilities();
      // Filter facilities for current branch
      const branchFacilities = response.data.filter(f => f.branch === user.branch?.id);
      setFacilities(branchFacilities);
    } catch (error) {
      console.error('Error fetching facilities:', error);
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
        await apiService.updateFacility(editingId, data);
      } else {
        await apiService.createFacility(data);
      }
      
      setShowForm(false);
      setFormData({ facilities: '' });
      setEditingId(null);
      fetchFacilities();
    } catch (error) {
      console.error('Error saving facility:', error);
    }
  };

  const handleEdit = (facility) => {
    setFormData({
      facilities: facility.facilities
    });
    setEditingId(facility.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this facility?')) {
      try {
        await apiService.deleteFacility(id);
        fetchFacilities();
      } catch (error) {
        console.error('Error deleting facility:', error);
      }
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Facilities Management</h1>
        <button className="btn" onClick={() => setShowForm(true)}>Add Facility</button>
      </div>

      {showForm && (
        <div className="form-container">
          <h3>{editingId ? 'Edit Facility' : 'Add New Facility'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Facilities Description</label>
              <textarea
                value={formData.facilities}
                onChange={(e) => setFormData({...formData, facilities: e.target.value})}
                required
                placeholder="Describe the facilities available at your branch"
              />
            </div>
            <div className="form-group">
              <button type="submit" className="btn">Save</button>
              <button type="button" className="btn btn-secondary" onClick={() => {
                setShowForm(false);
                setEditingId(null);
                setFormData({ facilities: '' });
              }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card-grid">
        {facilities.map(facility => (
          <div key={facility.id} className="card">
            <div className="card-header">
              <h3>Facility #{facility.id}</h3>
            </div>
            <div className="card-body">
              <p>{facility.facilities}</p>
              <div className="action-cell mt-2">
                <button className="btn" onClick={() => handleEdit(facility)}>Edit</button>
                <button className="btn btn-danger" onClick={() => handleDelete(facility.id)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Facilities;