import { useAuth } from '../contexts/AuthContext';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  
  const handleLogout = () => {
    logout();
  };
  
  const getNavLinks = () => {
    if (!user) return null;
    
    switch(user.usertype) {
      case 'ADMIN':
        return (
          <>
            <a href="/admin/dashboard">Dashboard</a>
            <a href="/admin/branches">Branches</a>
            <a href="/admin/staff">Staff</a>
            <a href="/admin/attendance">Attendance</a>
            <a href="/admin/feedback">Feedback</a>
            <a href="/admin/complaints">Complaints</a>
          </>
        );
      case 'BRANCH':
        return (
          <>
            <a href="/branch/dashboard">Dashboard</a>
            <a href="/branch/staff">Staff</a>
            <a href="/branch/attendance">Attendance</a>
            <a href="/branch/bookings">Bookings</a>
            <a href="/branch/assignwork">Assign Work</a>
            <a href="/branch/facilities">Facilities</a>
            <a href="/branch/offers">Offers</a>
          </>
        );
      case 'STAFF':
        return (
          <>
            <a href="/staff/dashboard">Dashboard</a>
            <a href="/staff/attendance">My Attendance</a>
            <a href="/staff/assignments">My Assignments</a>
          </>
        );
      case 'PUBLIC':
        return (
          <>
            <a href="/customer/dashboard">Dashboard</a>
            <a href="/customer/facilities">Facilities</a>
            <a href="/customer/offers">Offers</a>
            <a href="/customer/booking">Book Service</a>
            <a href="/customer/feedback">Feedback</a>
            <a href="/customer/complaints">Complaints</a>
          </>
        );
      default:
        return null;
    }
  };
    
  return (
    <div>
      <header className="header">
        <div className="container header-content">
          <div className="logo">GlamHub</div>
          <nav className="nav">
            {getNavLinks()}
          </nav>
          <div className="user-info">
            {user && (
              <>
                <span>Welcome, {user.username} ({user.usertype})</span>
                <button className="logout-btn" onClick={handleLogout}>Logout</button>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="container">
        {children}
      </main>
    </div>
  );
};

export default Layout;