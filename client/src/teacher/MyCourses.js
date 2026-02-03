import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './teacher.css';

const MyCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/teacher/courses', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setCourses(data.data);
      } else {
        console.error('Failed to fetch courses:', response.status);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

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

  const handleEdit = (courseId) => {
    window.location.href = `/teacher/edit-course/${courseId}`;
  };

  const handleSubmit = async (courseId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/teacher/courses/${courseId}/submit`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        fetchCourses(); // Refresh the list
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
        <div style={{ fontSize: '16px', color: '#64748b' }}>Loading courses...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="admin-header">
        <div>
          <h1 className="admin-title">My Courses</h1>
          <p className="admin-subtitle">Manage and track your course content</p>
        </div>
        <button
          className="admin-btn admin-btn-primary"
          onClick={() => navigate('/teacher/create-course')}
        >
          + Create New Course
        </button>
      </div>

      <div className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Course Title</th>
              <th>Code</th>
              <th>Department</th>
              <th>Status</th>
              <th>Created</th>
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
                    {course.description && (
                      <div style={{ 
                        fontSize: '12px', 
                        color: '#64748b', 
                        marginTop: '4px',
                        maxWidth: '300px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {course.description}
                      </div>
                    )}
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
                    {course.code || 'N/A'}
                  </span>
                </td>
                <td>{course.department}</td>
                <td>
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
                </td>
                <td>
                  {new Date(course.createdAt).toLocaleDateString()}
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {course.status === 'draft' && (
                      <>
                        <button 
                          className="admin-btn admin-btn-outline"
                          onClick={() => handleEdit(course._id)}
                          style={{ padding: '6px 12px', fontSize: '12px' }}
                        >
                          Edit
                        </button>
                        <button 
                          className="admin-btn admin-btn-secondary"
                          onClick={() => handleSubmit(course._id)}
                          style={{ padding: '6px 12px', fontSize: '12px' }}
                        >
                          Submit
                        </button>
                      </>
                    )}
                    {course.status === 'pending' && (
                      <span style={{
                        padding: '6px 12px',
                        fontSize: '12px',
                        color: '#64748b',
                        fontStyle: 'italic'
                      }}>
                        Under Review
                      </span>
                    )}
                    {course.status === 'approved' && (
                      <span style={{
                        padding: '6px 12px',
                        fontSize: '12px',
                        color: '#22c55e',
                        fontWeight: '500'
                      }}>
                        Approved
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {courses.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', color: '#64748b' }}>
                  <div style={{ padding: '40px 20px' }}>
                    <div style={{ fontSize: '48px', marginBottom: '16px' }}>📚</div>
                    <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
                      No courses yet
                    </div>
                    <div style={{ fontSize: '14px', color: '#64748b' }}>
                      Create your first course to get started
                    </div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MyCourses;
