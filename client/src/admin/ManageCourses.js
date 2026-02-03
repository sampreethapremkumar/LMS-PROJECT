import React, { useState, useEffect } from 'react';
import './admin.css';

const ManageCourses = () => {
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    code: '',
    description: '',
    credits: '',
    department: '',
    faculty: '',
    maxStudents: '60',
    schedule: {
      days: [],
      time: '',
      room: ''
    }
  });

  useEffect(() => {
    fetchCourses();
    fetchTeachers();
  }, []);

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/admin/courses', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setCourses(data.data);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/admin/teachers', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setTeachers(data.data);
      }
    } catch (error) {
      console.error('Error fetching teachers:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/admin/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          credits: parseInt(formData.credits),
          maxStudents: parseInt(formData.maxStudents)
        })
      });
      
      if (response.ok) {
        fetchCourses();
        setShowModal(false);
        resetForm();
      }
    } catch (error) {
      console.error('Error creating course:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:5000/api/admin/courses/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (response.ok) {
          fetchCourses();
        }
      } catch (error) {
        console.error('Error deleting course:', error);
      }
    }
  };

  const handlePublish = async (id, currentStatus) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/courses/${id}/publish`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        fetchCourses();
      }
    } catch (error) {
      console.error('Error publishing course:', error);
    }
  };

  const handleApprove = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/courses/${id}/approve`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        fetchCourses();
      }
    } catch (error) {
      console.error('Error approving course:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      code: '',
      description: '',
      credits: '',
      department: '',
      faculty: '',
      maxStudents: '60',
      schedule: {
        days: [],
        time: '',
        room: ''
      }
    });
    setEditingCourse(null);
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '400px' 
      }}>
        <div style={{ fontSize: '16px', color: '#64748b' }}>Loading courses...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Manage Courses</h1>
          <p className="admin-subtitle">Create and manage academic courses</p>
        </div>
        <button 
          className="admin-btn admin-btn-primary"
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
        >
          + Add Course
        </button>
      </div>

      <div className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Course Title</th>
              <th>Code</th>
              <th>Department</th>
              <th>Credits</th>
              <th>Assigned Faculty</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((course) => (
              <tr key={course._id}>
                <td>
                  <div>
                    <div style={{ fontWeight: '500', color: '#0f172a' }}>
                      {course.title}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      {course.enrolledStudents?.length || 0}/{course.maxStudents} enrolled
                    </div>
                  </div>
                </td>
                <td>
                  <span style={{
                    background: '#f3f4f6',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#374151'
                  }}>
                    {course.code}
                  </span>
                </td>
                <td>{course.department}</td>
                <td>{course.credits}</td>
                <td>
                  {course.faculty ? (
                    <div>
                      <div style={{ fontWeight: '500' }}>
                        {course.faculty.name}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>
                        {course.faculty.email}
                      </div>
                    </div>
                  ) : (
                    <span style={{ color: '#64748b' }}>Not assigned</span>
                  )}
                </td>
                <td>
                  <span className={`status-badge status-${course.status}`}>
                    {course.status}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {course.status === 'draft' && (
                      <button 
                        className="admin-btn admin-btn-warning"
                        onClick={() => handleApprove(course._id)}
                        style={{
                          backgroundColor: '#f59e0b',
                          borderColor: '#f59e0b',
                          color: 'white'
                        }}
                      >
                        Submit for Approval
                      </button>
                    )}
                    {course.status === 'pending' && (
                      <button 
                        className="admin-btn admin-btn-primary"
                        onClick={() => handleApprove(course._id)}
                      >
                        Approve
                      </button>
                    )}
                    {course.status === 'approved' && (
                      <button 
                        className="admin-btn admin-btn-success"
                        onClick={() => handlePublish(course._id, course.status)}
                        style={{
                          backgroundColor: '#22c55e',
                          borderColor: '#22c55e',
                          color: 'white',
                          fontWeight: '600'
                        }}
                      >
                        🚀 Publish
                      </button>
                    )}
                    {course.status === 'published' && (
                      <button 
                        className="admin-btn admin-btn-outline"
                        onClick={() => handlePublish(course._id, course.status)}
                        style={{
                          backgroundColor: '#ef4444',
                          borderColor: '#ef4444',
                          color: 'white',
                          fontWeight: '600'
                        }}
                      >
                        📭 Unpublish
                      </button>
                    )}
                    <button 
                      className="admin-btn admin-btn-danger"
                      onClick={() => handleDelete(course._id)}
                      style={{
                        backgroundColor: '#ef4444',
                        borderColor: '#ef4444',
                        color: 'white'
                      }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {courses.length === 0 && (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', color: '#64748b' }}>
                  No courses found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {editingCourse ? 'Edit Course' : 'Add New Course'}
              </h3>
              <button 
                className="modal-close"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>
            
            <form className="admin-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Course Title</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Course Code</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.code}
                  onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})}
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-input"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows="3"
                  required
                />
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <select
                    className="form-select"
                    value={formData.department}
                    onChange={(e) => setFormData({...formData, department: e.target.value})}
                    required
                  >
                    <option value="">Select Department</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Business">Business</option>
                    <option value="Arts">Arts</option>
                    <option value="Science">Science</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label className="form-label">Credits</label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    className="form-input"
                    value={formData.credits}
                    onChange={(e) => setFormData({...formData, credits: e.target.value})}
                    required
                  />
                </div>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Assigned Faculty</label>
                  <select
                    className="form-select"
                    value={formData.faculty}
                    onChange={(e) => setFormData({...formData, faculty: e.target.value})}
                    required
                  >
                    <option value="">Select Faculty</option>
                    {teachers.map((teacher) => (
                      <option key={teacher._id} value={teacher._id}>
                        {teacher.name} - {teacher.email}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label className="form-label">Max Students</label>
                  <input
                    type="number"
                    min="1"
                    className="form-input"
                    value={formData.maxStudents}
                    onChange={(e) => setFormData({...formData, maxStudents: e.target.value})}
                    required
                  />
                </div>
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
                  {editingCourse ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageCourses;
