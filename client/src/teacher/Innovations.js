import React, { useState, useEffect } from 'react';
import './teacher.css';

const Innovations = () => {
  const [innovations, setInnovations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'teaching',
    priority: 'medium',
    expectedImpact: '',
    implementationPlan: ''
  });

  const categories = [
    { value: 'teaching', label: 'Teaching Methods' },
    { value: 'pedagogy', label: 'Pedagogy Innovation' },
    { value: 'lms', label: 'LMS Enhancement' },
    { value: 'assessment', label: 'Assessment Tools' },
    { value: 'other', label: 'Other' }
  ];

  const priorities = [
    { value: 'low', label: 'Low Impact' },
    { value: 'medium', label: 'Medium Impact' },
    { value: 'high', label: 'High Impact' }
  ];

  useEffect(() => {
    fetchInnovations();
  }, []);

  const fetchInnovations = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/teacher/innovations', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setInnovations(data.data);
      }
    } catch (error) {
      console.error('Error fetching innovations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/teacher/innovations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      if (response.ok) {
        setShowModal(false);
        setFormData({
          title: '',
          description: '',
          category: 'teaching',
          priority: 'medium',
          expectedImpact: '',
          implementationPlan: ''
        });
        fetchInnovations(); // Refresh the list
      }
    } catch (error) {
      console.error('Error creating innovation:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#facc15';
      case 'approved': return '#22c55e';
      case 'rejected': return '#ef4444';
      default: return '#64748b';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#facc15';
      case 'low': return '#22c55e';
      default: return '#64748b';
    }
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '400px' 
      }}>
        <div style={{ fontSize: '16px', color: '#64748b' }}>Loading innovations...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Innovations</h1>
          <p className="admin-subtitle">Submit and track your innovative teaching ideas</p>
        </div>
        <button 
          className="admin-btn admin-btn-primary"
          onClick={() => setShowModal(true)}
        >
          + Submit Innovation
        </button>
      </div>

      <div className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Submitted</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {innovations.map((innovation) => (
              <tr key={innovation._id}>
                <td>
                  <div style={{ fontWeight: '500', color: '#0f172a' }}>
                    {innovation.title}
                  </div>
                  <div style={{ 
                    fontSize: '12px', 
                    color: '#64748b', 
                    marginTop: '4px',
                    maxWidth: '300px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    {innovation.description}
                  </div>
                </td>
                <td>
                  <span style={{
                    background: '#f3f4f6',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#374151',
                    textTransform: 'capitalize'
                  }}>
                    {innovation.category}
                  </span>
                </td>
                <td>
                  <span style={{
                    background: getPriorityColor(innovation.priority) + '20',
                    color: getPriorityColor(innovation.priority),
                    padding: '4px 8px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '500',
                    textTransform: 'capitalize'
                  }}>
                    {innovation.priority}
                  </span>
                </td>
                <td>
                  <span style={{
                    background: getStatusColor(innovation.status) + '20',
                    color: getStatusColor(innovation.status),
                    padding: '4px 12px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '500',
                    textTransform: 'capitalize'
                  }}>
                    {innovation.status}
                  </span>
                </td>
                <td>
                  <div style={{ fontSize: '14px', color: '#0f172a' }}>
                    {new Date(innovation.createdAt).toLocaleDateString()}
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      className="admin-btn admin-btn-outline"
                      onClick={() => window.location.href = `/teacher/innovation/${innovation._id}`}
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      View
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {innovations.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', color: '#64748b' }}>
                  <div style={{ padding: '40px 20px' }}>
                    <div style={{ fontSize: '48px', marginBottom: '16px' }}>💡</div>
                    <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
                      No innovations yet
                    </div>
                    <div style={{ fontSize: '14px', color: '#64748b' }}>
                      Share your innovative teaching ideas to contribute to faculty development
                    </div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Innovation Submission Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Submit New Innovation</h3>
              <button 
                className="modal-close"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>
            
            <form className="admin-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Innovation Title *</label>
                <input
                  type="text"
                  className="form-input"
                  name="title"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="e.g., Interactive Learning Dashboard"
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select
                  className="form-select"
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  required
                >
                  {categories.map(cat => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">Priority *</label>
                <select
                  className="form-select"
                  value={formData.priority}
                  onChange={(e) => setFormData({...formData, priority: e.target.value})}
                  required
                >
                  {priorities.map(pri => (
                    <option key={pri.value} value={pri.value}>
                      {pri.label}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea
                  className="form-input"
                  name="description"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Describe your innovation, its benefits, and implementation plan..."
                  rows="4"
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Expected Impact</label>
                <textarea
                  className="form-input"
                  name="expectedImpact"
                  value={formData.expectedImpact}
                  onChange={(e) => setFormData({...formData, expectedImpact: e.target.value})}
                  placeholder="What impact do you expect this innovation to have?"
                  rows="2"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Implementation Plan</label>
                <textarea
                  className="form-input"
                  name="implementationPlan"
                  value={formData.implementationPlan}
                  onChange={(e) => setFormData({...formData, implementationPlan: e.target.value})}
                  placeholder="How do you plan to implement this innovation?"
                  rows="3"
                />
              </div>
              
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button 
                  type="button"
                  className="admin-btn admin-btn-outline"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="admin-btn admin-btn-primary"
                >
                  Submit Innovation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Innovations;
