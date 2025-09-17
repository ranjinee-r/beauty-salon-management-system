import { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { Link } from 'react-router-dom';

const PublicDashboard = () => {
  const [branches, setBranches] = useState([]);
  const [offers, setOffers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line
  }, []);

  const fetchData = async () => {
    try {
      const [branchesRes, offersRes, bookingsRes, complaintsRes] = await Promise.all([
        apiService.getBranches(),
        apiService.getOffers(),
        apiService.getBookings(),
        apiService.getComplaints()
      ]);
      
      const currentDate = new Date().toISOString().split('T')[0];
      const activeOffers = offersRes.data.filter(offer => 
        offer.status === 'ACTIVE' &&
        offer.from_date <= currentDate && 
        (offer.to_date === '' || offer.to_date >= currentDate)
      );

      // Filter complaints for current user by user ID
      const userComplaints = complaintsRes.data.filter(
        c => c.user && String(c.user) === String(user.id)
      );

      setComplaints(userComplaints);

      // Filter bookings for current user
      const userBookings = bookingsRes.data.filter(booking => 
        booking.name === `${user.first_name} ${user.last_name}`.trim()
      );
      
      setBranches(branchesRes.data);
      setOffers(activeOffers.slice(0, 3));
      setBookings(userBookings.slice(0, 5));
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome to GlamHub, {user.first_name}!</h1>
        <p>Book your beauty services with ease</p>
      </div>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Branches</h3>
          <p>{branches.length}</p>
        </div>
        
        <div className="stat-card">
          <h3>Active Offers</h3>
          <p>{offers.length}</p>
        </div>
        
        <div className="stat-card">
          <h3>Your Bookings</h3>
          <p>{bookings.length}</p>
        </div>
        
        <div className="stat-card">
          <h3>Your Complaints</h3>
          <p>{complaints.length}</p>
        </div>
      </div>
      
      <div className="card-grid">
        <div className="card">
          <div className="card-header">
            <h3>Quick Actions</h3>
          </div>
          <div className="card-body">
            <div className="action-cell">
              <Link to="/customer/booking" className="btn">Book Service</Link>
              <Link to="/customer/facilities" className="btn">View Facilities</Link>
              <Link to="/customer/offers" className="btn">See Offers</Link>
            </div>
          </div>
        </div>
        
        {offers.length > 0 && (
          <div className="card">
            <div className="card-header">
              <h3>Current Offers</h3>
            </div>
            <div className="card-body">
              {offers.map(offer => (
                <div key={offer.id} className="mb-2">
                  <p><strong>{offer.offers}</strong></p>
                  <small>Valid until: {offer.to_date ? new Date(offer.to_date).toLocaleDateString() : 'Ongoing'}</small>
                </div>
              ))}
              <Link to="/customer/offers" className="btn">View All Offers</Link>
            </div>
          </div>
        )}
      </div>

      {complaints.length > 0 && (
        <div className="table-container mt-4">
          <h3 className="mb-2">Your Recent Complaints</h3>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Complaint</th>
                <th>Status</th>
                <th>Reply</th>
              </tr>
            </thead>
            <tbody>
              {complaints.slice(0, 5).map(complaint => (
                <tr key={complaint.id}>
                  <td>{complaint.id}</td>
                  <td>{complaint.details}</td>
                  <td>
                    <span className={`status-badge ${complaint.status?.toLowerCase()}`}>
                      {complaint.status}
                    </span>
                  </td>
                  <td>{complaint.reply || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {bookings.length > 0 && (
        <div className="table-container mt-4">
          <h3 className="mb-2">Your Recent Bookings</h3>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Date & Time</th>
                <th>Service</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(booking => (
                <tr key={booking.id}>
                  <td>{booking.id}</td>
                  <td>{new Date(booking.date).toLocaleDateString()} {booking.time}</td>
                  <td>{booking.details}</td>
                  <td>
                    <span className={`status-badge ${booking.status.toLowerCase()}`}>
                      {booking.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PublicDashboard;
