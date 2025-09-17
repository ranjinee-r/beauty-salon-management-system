import { useState, useEffect } from 'react';
import { apiService } from '../../services/api';

const PublicFacilities = () => {
  const [facilities, setFacilities] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBranches();
  }, []);

  useEffect(() => {
    if (selectedBranch) {
      fetchFacilities();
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

  const fetchFacilities = async () => {
    try {
      const response = await apiService.getFacilities();
      const branchFacilities = response.data.filter(f => f.branch == selectedBranch);
      setFacilities(branchFacilities);
    } catch (error) {
      console.error('Error fetching facilities:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Our Facilities</h1>
        <select value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)}>
          {branches.map(branch => (
            <option key={branch.id} value={branch.id}>{branch.branch_name}</option>
          ))}
        </select>
      </div>

      <div className="card-grid">
        {facilities.map(facility => (
          <div key={facility.id} className="card">
            <div className="card-header">
              <h3>{branches.find(b => b.id == facility.branch)?.branch_name} Branch</h3>
            </div>
            <div className="card-body">
              <p>{facility.facilities}</p>
            </div>
          </div>
        ))}
        
        {facilities.length === 0 && (
          <div className="text-center">
            <p>No facilities information available for this branch.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PublicFacilities;