import React, { useState, useEffect, useCallback } from 'react';
import './student.css';

const Assignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState('');

  const fetchAssignments = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const url = selectedCourse 
        ? `http://localhost:5000/api/student/assignments?courseId=${selectedCourse}`
        : 'http://localhost:5000/api/student/assignments';
      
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
    fetchAssignments();
  }, [fetchAssignments]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'submitted': return '#22c55e';
      case 'pending': return '#f59e0b';
      case 'graded': return '#3b82f6';
      case 'overdue': return '#ef4444';
      default: return '#64748b';
    }
  };

  const getStatusBg = (status) => {
    switch (status) {
      case 'submitted': return '#f0fdf4';
      case 'pending': return '#fef3c7';
      case 'graded': return '#eff6ff';
      case 'overdue': return '#fef2f2';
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

  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date();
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
          <p className="admin-subtitle">View and submit your course assignments</p>
        </div>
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
            {/* This would be populated with actual courses */}
            <option value="course1">Course 1</option>
            <option value="course2">Course 2</option>
          </select>
        </div>
      </div>

      {assignments.length === 0 ? (
        <div className="admin-card">
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.3 }}>📝</div>
            <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
              No assignments found
            </div>
            <div style={{ fontSize: '14px', color: '#64748b' }}>
              {selectedCourse ? 'No assignments for this course' : 'No assignments available'}
            </div>
          </div>
        </div>
      ) : (
        <div className="admin-card">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Assignment Title</th>
                <th>Course</th>
                <th>Due Date</th>
                <th>Points</th>
                <th>Status</th>
                <th>Submission Date</th>
                <th>Score</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map((assignment) => {
                const overdue = !assignment.submissionDate && isOverdue(assignment.dueDate);
                const status = overdue ? 'overdue' : assignment.submissionStatus || 'pending';
                
                return (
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
                      <div style={{ fontSize: '14px', color: '#374151' }}>
                        {assignment.courseId?.title || 'N/A'}
                      </div>
                      {assignment.courseId?.code && (
                        <div style={{ 
                          fontSize: '10px', 
                          color: '#64748b',
                          marginTop: '2px'
                        }}>
                          {assignment.courseId.code}
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ 
                        fontSize: '14px', 
                        color: overdue ? '#ef4444' : '#0f172a',
                        fontWeight: overdue ? '600' : '400'
                      }}>
                        {formatDate(assignment.dueDate)}
                      </div>
                      {overdue && (
                        <div style={{ 
                          fontSize: '10px', 
                          color: '#ef4444',
                          marginTop: '2px'
                        }}>
                          OVERDUE
                        </div>
                      )}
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
                        {assignment.totalPoints || 100}
                      </span>
                    </td>
                    <td>
                      <span style={{
                        background: getStatusBg(status),
                        color: getStatusColor(status),
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '500',
                        textTransform: 'capitalize'
                      }}>
                        {status}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontSize: '14px', color: '#374151' }}>
                        {assignment.submissionDate ? formatDate(assignment.submissionDate) : '-'}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '14px', color: '#374151' }}>
                        {assignment.score ? `${assignment.score}/${assignment.totalPoints || 100}` : '-'}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button 
                          className="admin-btn admin-btn-outline"
                          onClick={() => window.location.href = `/student/assignment/${assignment._id}`}
                          style={{ padding: '6px 12px', fontSize: '12px' }}
                        >
                          {status === 'submitted' ? 'View' : 'Submit'}
                        </button>
                        {status === 'graded' && (
                          <button 
                            className="admin-btn admin-btn-outline"
                            onClick={() => window.location.href = `/student/assignment/${assignment._id}/feedback`}
                            style={{ padding: '6px 12px', fontSize: '12px' }}
                          >
                            Feedback
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Assignments;
