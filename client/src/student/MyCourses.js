import React, { useState, useEffect, useCallback } from 'react';
import './student.css';

const MyCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCourses = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/student/courses', {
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
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'enrolled': return '#22c55e';
      case 'completed': return '#3b82f6';
      case 'dropped': return '#ef4444';
      default: return '#64748b';
    }
  };

  const getStatusBg = (status) => {
    switch (status) {
      case 'enrolled': return '#f0fdf4';
      case 'completed': return '#eff6ff';
      case 'dropped': return '#fef2f2';
      default: return '#f8fafc';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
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
          <p className="admin-subtitle">View your enrolled courses and track progress</p>
        </div>
        <button 
          className="admin-btn admin-btn-primary"
          onClick={() => window.location.href = '/student/browse-courses'}
        >
          Browse Courses
        </button>
      </div>

      {courses.length === 0 ? (
        <div className="admin-card">
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.3 }}>📚</div>
            <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
              No courses enrolled yet
            </div>
            <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '24px' }}>
              Start your learning journey by enrolling in available courses
            </div>
            <button 
              className="admin-btn admin-btn-primary"
              onClick={() => window.location.href = '/student/browse-courses'}
            >
              Browse Courses
            </button>
          </div>
        </div>
      ) : (
        <div className="admin-card">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Course Name</th>
                <th>Instructor</th>
                <th>Department</th>
                <th>Progress</th>
                <th>Status</th>
                <th>Enrolled</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((enrollment) => (
                <tr key={enrollment._id}>
                  <td>
                    <div style={{ fontWeight: '500', color: '#0f172a' }}>
                      {enrollment.courseId?.title || 'Course'}
                    </div>
                    {enrollment.courseId?.code && (
                      <div style={{ 
                        fontSize: '12px', 
                        color: '#64748b', 
                        marginTop: '4px'
                      }}>
                        {enrollment.courseId.code}
                      </div>
                    )}
                  </td>
                  <td>
                    <div style={{ fontSize: '14px', color: '#374151' }}>
                      {enrollment.courseId?.createdBy?.name || 'Instructor'}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: '14px', color: '#374151' }}>
                      {enrollment.courseId?.department || 'N/A'}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{
                        flex: 1,
                        height: '8px',
                        background: '#e2e8f0',
                        borderRadius: '4px',
                        overflow: 'hidden',
                        maxWidth: '100px'
                      }}>
                        <div style={{
                          width: `${enrollment.progressPercentage || 0}%`,
                          height: '100%',
                          background: '#3b82f6',
                          borderRadius: '4px'
                        }}></div>
                      </div>
                      <span style={{ fontSize: '12px', color: '#374151' }}>
                        {enrollment.progressPercentage || 0}%
                      </span>
                    </div>
                  </td>
                  <td>
                    <span style={{
                      background: getStatusBg(enrollment.status),
                      color: getStatusColor(enrollment.status),
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: '500',
                      textTransform: 'capitalize'
                    }}>
                      {enrollment.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontSize: '14px', color: '#374151' }}>
                      {formatDate(enrollment.enrolledAt)}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        className="admin-btn admin-btn-outline"
                        onClick={() => window.location.href = `/student/course/${enrollment.courseId._id}`}
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                      >
                        View
                      </button>
                      {enrollment.status === 'enrolled' && (
                        <button 
                          className="admin-btn admin-btn-outline"
                          onClick={() => window.location.href = `/student/course/${enrollment.courseId._id}`}
                          style={{ padding: '6px 12px', fontSize: '12px' }}
                        >
                          Continue
                        </button>
                      )}
                    </div>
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

export default MyCourses;
