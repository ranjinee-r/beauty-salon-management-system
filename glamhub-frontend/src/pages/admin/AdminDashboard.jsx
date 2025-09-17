import { useState, useEffect } from 'react';
import { apiService } from '../../services/api';


const AdminDashboard = () => {
  const [branches, setBranches] = useState([]);
  const [staff, setStaff] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [branchesRes, staffRes, feedbackRes, complaintsRes] = await Promise.all([
          apiService.getBranches(),
          apiService.getStaff(),
          apiService.getFeedback(),
          apiService.getComplaints()
        ]);
        
        setBranches(branchesRes.data);
        setStaff(staffRes.data);
        setFeedback(feedbackRes.data);
        setComplaints(complaintsRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);
  
  if (loading) return <div className="loading">Loading...</div>;
  
  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <p>Manage your beauty salon system</p>
      </div>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Branches</h3>
          <p>{branches.length}</p>
        </div>
        
        <div className="stat-card">
          <h3>Staff Members</h3>
          <p>{staff.length}</p>
        </div>
        
        <div className="stat-card">
          <h3>Pending Feedback</h3>
          <p>{feedback.filter(f => f.status === 'NEW').length}</p>
        </div>
        
        <div className="stat-card">
          <h3>Pending Complaints</h3>
          <p>{complaints.filter(c => c.status === 'NEW').length}</p>
        </div>
      </div>
      
      <div className="table-container">
        <h3 className="mb-2">Recent Complaints</h3>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Details</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {complaints.slice(0, 5).map(complaint => (
              <tr key={complaint.id}>
                <td>{complaint.id}</td>
                <td>{complaint.details.substring(0, 50)}...</td>
                <td>
                  <span className={`status-badge ${complaint.status.toLowerCase()}`}>
                    {complaint.status}
                  </span>
                </td>
                <td>{new Date(complaint.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;