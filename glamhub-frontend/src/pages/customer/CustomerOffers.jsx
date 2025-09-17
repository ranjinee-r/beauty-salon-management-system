import { useState, useEffect } from 'react';
import { apiService } from '../../services/api';

const PublicOffers = () => {
  const [offers, setOffers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBranches();
  }, []);

  useEffect(() => {
    if (selectedBranch) {
      fetchOffers();
    }
  }, [selectedBranch]);

  const fetchBranches = async () => {
    try {
      const response = await apiService.getBranches();
      setBranches(response.data);
      if (response.data.length > 0) {
        setSelectedBranch(response.data[0].id);
      }
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  };

  const fetchOffers = async () => {
    try {
      const response = await apiService.getOffers();
      const currentDate = new Date().toISOString().split('T')[0];
      
      const branchOffers = response.data.filter(offer => 
        offer.branch == selectedBranch && 
        offer.status === 'ACTIVE' &&
        offer.from_date <= currentDate && 
        (offer.to_date === '' || offer.to_date >= currentDate)
      );
      
      setOffers(branchOffers);
    } catch (error) {
      console.error('Error fetching offers:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Current Offers</h1>
        <select value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)}>
          {branches.map(branch => (
            <option key={branch.id} value={branch.id}>{branch.branch_name}</option>
          ))}
        </select>
      </div>

      <div className="card-grid">
        {offers.map(offer => (
          <div key={offer.id} className="card">
            <div className="card-header">
              <h3>Special Offer #{offer.id}</h3>
              <span className="status-badge active">Active</span>
            </div>
            <div className="card-body">
              <p>{offer.offers}</p>
              <p><strong>Valid from:</strong> {new Date(offer.from_date).toLocaleDateString()}</p>
              {offer.to_date && (
                <p><strong>Valid to:</strong> {new Date(offer.to_date).toLocaleDateString()}</p>
              )}
              <p><strong>Branch:</strong> {branches.find(b => b.id == offer.branch)?.branch_name}</p>
            </div>
          </div>
        ))}
        
        {offers.length === 0 && (
          <div className="text-center">
            <p>No current offers available for this branch.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PublicOffers;