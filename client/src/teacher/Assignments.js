import React, { useState, useEffect, useCallback } from 'react';
import './teacher.css';

const Assignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/teacher/courses', {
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
    }
  };

  const fetchAssignments = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const url = selectedCourse 
        ? `http://localhost:5000/api/teacher/assignments?courseId=${selectedCourse}`
        : 'http://localhost:5000/api/teacher/assignments';
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setAssignments(data.data);
      }
    } catch (error) {
      console.error('Error fetching assignments:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedCourse]);

  useEffect(() => {
    fetchCourses();
    fetchAssignments();
  }, [fetchAssignments]);

  useEffect(() => {
    if (selectedCourse) {
      fetchAssignments();
    }
  }, [selectedCourse, fetchAssignments]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'draft': return '#64748b';
      case 'published': return '#22c55e';
      case 'closed': return '#ef4444';
      default: return '#64748b';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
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
        <div style={{ fontSize: '16px', color: '#64748b' }}>Loading assignments...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Assignments</h1>
          <p className="admin-subtitle">Create and manage course assignments</p>
        </div>
        <button 
          className="admin-btn admin-btn-primary"
          onClick={() => window.location.href = '/teacher/create-assignment'}
        >
          + Create Assignment
        </button>
      </div>

      {/* Course Filter */}
      <div className="admin-card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <label style={{ fontSize: '14px', fontWeight: '500', color: '#374151' }}>
            Filter by Course:
          </label>
          <select
            className="form-select"
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            style={{ width: '250px' }}
          >
            <option value="">All Courses</option>
            {courses.map(course => (
              <option key={course._id} value={course._id}>
                {course.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Assignment Title</th>
              <th>Course</th>
              <th>Due Date</th>
              <th>Points</th>
              <th>Submissions</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map((assignment) => (
              <tr key={assignment._id}>
                <td>
                  <div style={{ fontWeight: '500', color: '#0f172a' }}>
                    {assignment.title}
                  </div>
                  {assignment.description && (
                    <div style={{ 
                      fontSize: '12px', 
                      color: '#64748b', 
                      marginTop: '4px',
                      maxWidth: '250px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {assignment.description}
                    </div>
                  )}
                </td>
                <td>
                  <div style={{ fontSize: '12px', color: '#374151' }}>
                    {assignment.course?.title || 'N/A'}
                  </div>
                  {assignment.course?.code && (
                    <div style={{ 
                      fontSize: '10px', 
                      color: '#64748b',
                      marginTop: '2px'
                    }}>
                      {assignment.course.code}
                    </div>
                  )}
                </td>
                <td>
                  <div style={{ fontSize: '14px', color: '#0f172a' }}>
                    {formatDate(assignment.dueDate)}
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
                    {assignment.totalPoints}
                  </span>
                </td>
                <td>
                  <div style={{ fontSize: '14px', color: '#0f172a' }}>
                    {assignment.submissionCount}
                  </div>
                </td>
                <td>
                  <span style={{
                    background: getStatusColor(assignment.status) + '20',
                    color: getStatusColor(assignment.status),
                    padding: '4px 12px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '500',
                    textTransform: 'capitalize'
                  }}>
                    {assignment.status}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      className="admin-btn admin-btn-outline"
                      onClick={() => window.location.href = `/teacher/assignment/${assignment._id}`}
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      View
                    </button>
                    <button 
                      className="admin-btn admin-btn-outline"
                      onClick={() => window.location.href = `/teacher/edit-assignment/${assignment._id}`}
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      Edit
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {assignments.length === 0 && (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', color: '#64748b' }}>
                  <div style={{ padding: '40px 20px' }}>
                    <div style={{ fontSize: '48px', marginBottom: '16px' }}>📝</div>
                    <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
                      No assignments yet
                    </div>
                    <div style={{ fontSize: '14px', color: '#64748b' }}>
                      Create your first assignment to get started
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

export default Assignments;
