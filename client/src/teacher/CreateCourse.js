import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './teacher.css';

const CreateCourse = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    department: '',
    regulation: '',
    lmsComponents: [],
    innovationTag: false
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const departments = [
    'Computer Science',
    'Engineering',
    'Business',
    'Arts',
    'Science',
    'Mathematics',
    'Physics',
    'Chemistry',
    'Biology'
  ];

  const regulations = [
    'ABET',
    'NAAC',
    'NBA',
    'AICTE',
    'Other'
  ];

  const lmsComponentOptions = [
    'Video Lectures',
    'Interactive Quizzes',
    'Assignments',
    'Discussion Forums',
    'Live Sessions',
    'Resource Library',
    'Progress Tracking',
    'Analytics Dashboard'
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      if (name === 'lmsComponents') {
        // Handle lmsComponents checkbox array
        setFormData(prev => ({
          ...prev,
          lmsComponents: checked 
            ? [...(prev.lmsComponents || []), value]
            : (prev.lmsComponents || []).filter(comp => comp !== value)
        }));
      } else {
        // Handle other checkboxes
        setFormData(prev => ({
          ...prev,
          [name]: checked
        }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleRemoveComponent = (componentToRemove) => {
    setFormData(prev => ({
      ...prev,
      lmsComponents: prev.lmsComponents.filter(comp => comp !== componentToRemove)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/teacher/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      if (response.ok) {
        setSuccess(true);
        setFormData({
          title: '',
          description: '',
          department: '',
          regulation: '',
          lmsComponents: [],
          innovationTag: false
        });
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Failed to create course');
      }
    } catch (error) {
      console.error('Error creating course:', error);
      alert('Failed to create course. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="admin-card" style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px', color: '#22c55e' }}>
          ✅
        </div>
        <h2 style={{ fontSize: '24px', fontWeight: '600', color: '#0f172a', marginBottom: '12px' }}>
          Course Created Successfully!
        </h2>
        <p style={{ fontSize: '16px', color: '#64748b', marginBottom: '24px' }}>
          Your course has been created as a draft. You can edit it or submit for approval.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button
            className="admin-btn admin-btn-primary"
            onClick={() => navigate('/teacher/courses')}
          >
            View My Courses
          </button>
          <button
            className="admin-btn admin-btn-outline"
            onClick={() => {
              setSuccess(false);
              setFormData({
                title: '',
                description: '',
                department: '',
                regulation: '',
                lmsComponents: [],
                innovationTag: false
              });
            }}
          >
            Create Another Course
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Create New Course</h1>
          <p className="admin-subtitle">Design your course content and structure</p>
        </div>
        <button
          className="admin-btn admin-btn-outline"
          onClick={() => navigate('/teacher/courses')}
        >
          ← Back to Courses
        </button>
      </div>

      <div className="admin-card">
        <form className="admin-form" onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            <div className="form-group">
              <label className="form-label">Course Title *</label>
              <input
                type="text"
                className="form-input"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g., Introduction to Computer Science"
                required
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Department *</label>
              <select
                className="form-select"
                name="department"
                value={formData.department}
                onChange={handleChange}
                required
              >
                <option value="">Select Department</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Course Description *</label>
            <textarea
              className="form-input"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Provide a detailed description of your course content, objectives, and learning outcomes..."
              rows="4"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            <div className="form-group">
              <label className="form-label">Regulation *</label>
              <select
                className="form-select"
                name="regulation"
                value={formData.regulation}
                onChange={handleChange}
                required
              >
                <option value="">Select Regulation</option>
                {regulations.map(reg => (
                  <option key={reg} value={reg}>{reg}</option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label className="form-label">Course Code (Optional)</label>
              <input
                type="text"
                className="form-input"
                name="code"
                value={formData.code || ''}
                onChange={handleChange}
                placeholder="e.g., CS101"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">LMS Components</label>
            <div style={{ marginBottom: '12px' }}>
              {lmsComponentOptions.map(component => (
                <label key={component} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 12px',
                  margin: '4px 0',
                  borderRadius: '6px',
                  background: formData.lmsComponents.includes(component) ? '#eff6ff' : '#f8fafc',
                  border: `1px solid ${formData.lmsComponents.includes(component) ? '#2563eb' : '#e2e8f0'}`,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}>
                  <input
                    type="checkbox"
                    name="lmsComponents"
                    value={component}
                    checked={formData.lmsComponents.includes(component)}
                    onChange={handleChange}
                    style={{ display: 'none' }}
                  />
                  <span style={{
                    fontSize: '14px',
                    color: formData.lmsComponents.includes(component) ? '#2563eb' : '#374151'
                  }}>
                    {formData.lmsComponents.includes(component) ? '✓' : ''}
                  </span>
                  <span style={{ fontSize: '14px', color: '#374151' }}>
                    {component}
                  </span>
                </label>
              ))}
            </div>
            
            {formData.lmsComponents.length > 0 && (
              <div style={{ marginTop: '12px' }}>
                <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
                  Selected Components:
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {formData.lmsComponents.map((component, index) => (
                    <span key={index} style={{
                      background: '#eff6ff',
                      color: '#2563eb',
                      padding: '4px 8px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      {component}
                      <button
                        type="button"
                        onClick={() => handleRemoveComponent(component)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#2563eb',
                          cursor: 'pointer',
                          fontSize: '14px'
                        }}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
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
                onChange={handleChange}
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
              onClick={() => navigate('/teacher/courses')}
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="admin-btn admin-btn-primary"
              disabled={loading}
            >
              {loading ? 'Creating...' : 'Create Course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateCourse;
