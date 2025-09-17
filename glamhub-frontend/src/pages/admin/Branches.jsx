// pages/admin/Branches.jsx
import { useState, useEffect } from 'react';
import { apiService } from '../../services/api';

const Branches = () => {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    branch_name: '',
    place: '',
    post: '',
    district: '',
    username: '',
    password: '',
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    try {
      const response = await apiService.getBranches();
      setBranches(response.data);
    } catch (error) {
      console.error('Error fetching branches:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        // Only update branch details, not user
        await apiService.updateBranch(editingId, {
          branch_name: formData.branch_name,
          place: formData.place,
          post: formData.post,
          district: formData.district
        });
      } else {
        // 1. Register branch user
        const userRes = await apiService.register({
          username: formData.username,
          password: formData.password,
          usertype: "BRANCH"
        });
        // 2. Create branch with admin=user.id
        await apiService.createBranch({
          branch_name: formData.branch_name,
          place: formData.place,
          post: formData.post,
          district: formData.district,
        });
      }
      setShowForm(false);
      setFormData({
        branch_name: '',
        place: '',
        post: '',
        district: '',
        username: '',
        password: '',
      });
      setEditingId(null);
      fetchBranches();
    } catch (error) {
      console.error('Error saving branch:', error);
    }
  };

  const handleEdit = (branch) => {
    setFormData({
      branch_name: branch.branch_name,
      place: branch.place,
      post: branch.post,
      district: branch.district,
      username: '', // clear username/password for edit
      password: ''
    });
    setEditingId(branch.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this branch?')) {
      try {
        await apiService.deleteBranch(id);
        fetchBranches();
      } catch (error) {
        console.error('Error deleting branch:', error);
      }
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Manage Branches</h1>
        <button className="btn" onClick={() => {
          setShowForm(true);
          setEditingId(null);
          setFormData({
            branch_name: '',
            place: '',
            post: '',
            district: '',
            username: '',
            password: '',
          });
        }}>Add New Branch</button>
      </div>

      {showForm && (
        <div className="form-container">
          <h3>{editingId ? 'Edit Branch' : 'Add New Branch'}</h3>
          <form onSubmit={handleSubmit}>
            {!editingId && (
              <>
                <div className="form-group">
                  <label>Username</label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    required
                  />
                </div>
              </>
            )}
            <div className="form-group">
              <label>Branch Name</label>
              <input
                type="text"
                value={formData.branch_name}
                onChange={(e) => setFormData({...formData, branch_name: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label>Place</label>
              <input
                type="text"
                value={formData.place}
                onChange={(e) => setFormData({...formData, place: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label>Post</label>
              <input
                type="text"
                value={formData.post}
                onChange={(e) => setFormData({...formData, post: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label>District</label>
              <input
                type="text"
                value={formData.district}
                onChange={(e) => setFormData({...formData, district: e.target.value})}
              />
            </div>
            <div className="form-group">
              <button type="submit" className="btn">Save</button>
              <button type="button" className="btn btn-secondary" onClick={() => {
                setShowForm(false);
                setEditingId(null);
                setFormData({
                  branch_name: '',
                  place: '',
                  post: '',
                  district: '',
                  username: '',
                  password: '',
                });
              }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Branch Name</th>
              <th>Place</th>
              <th>Post</th>
              <th>District</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {branches.map(branch => (
              <tr key={branch.id}>
                <td>{branch.id}</td>
                <td>{branch.branch_name}</td>
                <td>{branch.place}</td>
                <td>{branch.post}</td>
                <td>{branch.district}</td>
                <td className="action-cell">
                  <button className="btn" onClick={() => handleEdit(branch)}>Edit</button>
                  <button className="btn btn-danger" onClick={() => handleDelete(branch.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Branches;