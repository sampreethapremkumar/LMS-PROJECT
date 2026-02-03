import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './teacher.css';

const CourseDetails = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});

  const fetchCourse = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/teacher/courses/${courseId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setCourse(data.data);
        setFormData(data.data);
      }
    } catch (error) {
      console.error('Error fetching course:', error);
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    fetchCourse();
  }, [fetchCourse]);

  const handleEdit = () => {
    setEditing(true);
  };

  const handleCancel = () => {
    setEditing(false);
    setFormData(course);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/teacher/courses/${courseId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      if (response.ok) {
        setCourse(await response.json().then(data => data.data));
        setEditing(false);
      }
    } catch (error) {
      console.error('Error updating course:', error);
    }
  };

  const handleSubmit = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/teacher/courses/${courseId}/submit`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        setCourse(prev => ({ ...prev, status: 'pending' }));
        alert('Course submitted for approval!');
      }
    } catch (error) {
      console.error('Error submitting course:', error);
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
        <div style={{ fontSize: '16px', color: '#64748b' }}>Loading course details...</div>
      </div>
    );
  }

  if (!course) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>📚</div>
        <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
          Course not found
        </div>
        <div style={{ fontSize: '14px', color: '#64748b' }}>
          The requested course could not be found or you don't have access to view it.
        </div>
        <button 
          className="admin-btn admin-btn-outline"
          onClick={() => navigate('/teacher/courses')}
          style={{ marginTop: '16px' }}
        >
          Back to Courses
        </button>
      </div>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'draft': return '#64748b';
      case 'pending': return '#facc15';
      case 'approved': return '#22c55e';
      case 'published': return '#22c55e';
      default: return '#64748b';
    }
  };

  const getStatusBg = (status) => {
    switch (status) {
      case 'draft': return '#f8fafc';
      case 'pending': return '#fef3c7';
      case 'approved': return '#f0fdf4';
      case 'published': return '#f0fdf4';
      default: return '#f8fafc';
    }
  };

  return (
    <div>
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Course Details</h1>
          <p className="admin-subtitle">View and manage course information</p>
        </div>
        <button 
          className="admin-btn admin-btn-outline"
          onClick={() => navigate('/teacher/courses')}
        >
          ← Back to Courses
        </button>
      </div>

      <div className="admin-card">
        {editing ? (
          <form className="admin-form" onSubmit={handleSave}>
            <div className="form-group">
              <label className="form-label">Course Title *</label>
              <input
                type="text"
                className="form-input"
                name="title"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                required
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea
                className="form-input"
                name="description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                rows="4"
                required
              />
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              <div className="form-group">
                <label className="form-label">Department *</label>
                <select
                  className="form-select"
                  name="department"
                  value={formData.department}
                  onChange={(e) => setFormData({...formData, department: e.target.value})}
                  required
                  disabled
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Business">Business</option>
                  <option value="Arts">Arts</option>
                  <option value="Science">Science</option>
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">Regulation *</label>
                <select
                  className="form-select"
                  name="regulation"
                  value={formData.regulation}
                  onChange={(e) => setFormData({...formData, regulation: e.target.value})}
                  required
                  disabled
                >
                  <option value="ABET">ABET</option>
                  <option value="NAAC">NAAC</option>
                  <option value="NBA">NBA</option>
                  <option value="AICTE">AICTE</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Course Code</label>
              <input
                type="text"
                className="form-input"
                name="code"
                value={formData.code || ''}
                onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})}
                placeholder="e.g., CS101"
                disabled
              />
            </div>

            <div className="form-group">
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                color: '#374151'
              }}>
                <input
                  type="checkbox"
                  name="innovationTag"
                  checked={formData.innovationTag}
                  onChange={(e) => setFormData({...formData, innovationTag: e.target.checked})}
                  disabled
                />
                Mark as Innovation Course
              </label>
              {formData.innovationTag && (
                <div style={{
                  marginTop: '8px',
                  padding: '12px',
                  background: '#faf5ff',
                  border: '1px solid #e9d5ff',
                  borderRadius: '6px',
                  fontSize: '12px',
                  color: '#6b21a8'
                }}>
                  💡 This course will be highlighted for innovative teaching methods and content
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button 
                type="button"
                className="admin-btn admin-btn-outline"
                onClick={handleCancel}
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="admin-btn admin-btn-primary"
              >
                Save Changes
              </button>
            </div>
          </form>
        ) : (
          <div>
            <div style={{ marginBottom: '24px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '16px'
              }}>
                <div>
                  <h2 style={{
                    fontSize: '24px',
                    fontWeight: '600',
                    color: '#0f172a',
                    marginBottom: '8px'
                  }}>
                    {course.title}
                  </h2>
                  <div style={{
                    fontSize: '16px',
                    color: '#64748b',
                    marginBottom: '4px'
                  }}>
                    {course.code}
                  </div>
                </div>
                <div>
                  <span style={{
                    background: getStatusBg(course.status),
                    color: getStatusColor(course.status),
                    padding: '4px 12px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '500',
                    textTransform: 'capitalize'
                  }}>
                    {course.status}
                  </span>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <h3 style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '12px'
              }}>
                Course Description
              </h3>
              <p style={{
                fontSize: '14px',
                color: '#374151',
                lineHeight: '1.6'
              }}>
                {course.description}
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
              <div>
                <div style={{ fontSize: '14px', color: '#374151', marginBottom: '8px' }}>
                  Department:
                </div>
                <div style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#0f172a'
                }}>
                  {course.department}
                </div>
              </div>
              
              <div>
                <div style={{ fontSize: '14px', color: '#374151', marginBottom: '8px' }}>
                  Regulation:
                </div>
                <div style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#0f172a'
                }}>
                  {course.regulation}
                </div>
              </div>
              
              <div>
                <div style={{ fontSize: '14px', color: '#374151', marginBottom: '8px' }}>
                  Created:
                </div>
                <div style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#0f172a'
                }}>
                  {new Date(course.createdAt).toLocaleDateString()}
                </div>
              </div>

              {course.innovationTag && (
                <div>
                  <div style={{ fontSize: '14px', color: '#374151', marginBottom: '8px' }}>
                    Innovation Tag:
                  </div>
                  <div style={{
                    fontSize: '16px',
                    fontWeight: '600',
                    color: '#a855f7'
                  }}>
                    ✓ Innovation Course
                  </div>
                </div>
              )}
            </div>

            {course.status === 'draft' && (
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '32px' }}>
                <button 
                  className="admin-btn admin-btn-outline"
                  onClick={handleEdit}
                >
                  Edit Course
                </button>
                <button 
                  className="admin-btn admin-btn-secondary"
                  onClick={handleSubmit}
                >
                  Submit for Approval
                </button>
              </div>
            )}

            {course.status === 'pending' && (
              <div style={{
                padding: '20px',
                background: '#fef3c7',
                border: '1px solid #fde68a',
                borderRadius: '8px',
                textAlign: 'center',
                marginTop: '24px'
              }}>
                <div style={{ fontSize: '16px', fontWeight: '600', color: '#92400e', marginBottom: '8px' }}>
                  ⏳ Under Review
                </div>
                <div style={{ fontSize: '14px', color: '#92400e' }}>
                  Your course is currently under administrative review. You will be notified once a decision is made.
                </div>
              </div>
            )}

            {course.status === 'approved' && (
              <div style={{
                padding: '20px',
                background: '#f0fdf4',
                border: '1px solid #bbf7d0',
                borderRadius: '8px',
                textAlign: 'center',
                marginTop: '24px'
              }}>
                <div style={{ fontSize: '16px', fontWeight: '600', color: '#166534', marginBottom: '8px' }}>
                  ✅ Approved
                </div>
                <div style={{ fontSize: '14px', color: '#15803d' }}>
                  Congratulations! Your course has been approved and will be published by administrators.
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseDetails;
