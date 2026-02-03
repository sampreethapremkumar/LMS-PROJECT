import React, { useState, useEffect, useCallback } from 'react';
import './student.css';

const StudentDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/student/dashboard', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setDashboardData(data.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '400px' 
      }}>
        <div style={{ fontSize: '16px', color: '#64748b' }}>Loading dashboard...</div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>📚</div>
        <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
          Dashboard not available
        </div>
        <div style={{ fontSize: '14px', color: '#64748b' }}>
          Please try again later.
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Student Dashboard</h1>
          <p className="admin-subtitle">Track your learning progress and achievements</p>
        </div>
      </div>

      {/* Stats Overview */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '24px',
        marginBottom: '32px'
      }}>
        <div className="admin-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>
                Enrolled Courses
              </div>
              <div style={{ fontSize: '32px', fontWeight: '700', color: '#0f172a' }}>
                {dashboardData.enrolledCourses}
              </div>
            </div>
            <div style={{ fontSize: '48px', opacity: 0.2 }}>📚</div>
          </div>
        </div>

        <div className="admin-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>
                Completed Courses
              </div>
              <div style={{ fontSize: '32px', fontWeight: '700', color: '#22c55e' }}>
                {dashboardData.completedCourses}
              </div>
            </div>
            <div style={{ fontSize: '48px', opacity: 0.2 }}>✅</div>
          </div>
        </div>

        <div className="admin-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>
                Average Progress
              </div>
              <div style={{ fontSize: '32px', fontWeight: '700', color: '#3b82f6' }}>
                {dashboardData.totalProgress}%
              </div>
            </div>
            <div style={{ fontSize: '48px', opacity: 0.2 }}>📊</div>
          </div>
        </div>

        <div className="admin-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>
                Pending Assignments
              </div>
              <div style={{ fontSize: '32px', fontWeight: '700', color: '#f59e0b' }}>
                {dashboardData.pendingAssignments}
              </div>
            </div>
            <div style={{ fontSize: '48px', opacity: 0.2 }}>📝</div>
          </div>
        </div>
      </div>

      {/* Continue Learning */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', marginBottom: '32px' }}>
        <div className="admin-card">
          <h3 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#0f172a',
            marginBottom: '20px'
          }}>
            Continue Learning
          </h3>
          
          {dashboardData.recentCourses && dashboardData.recentCourses.length > 0 ? (
            <div style={{ display: 'grid', gap: '16px' }}>
              {dashboardData.recentCourses.map((enrollment) => (
                <div key={enrollment._id} style={{
                  padding: '16px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <div style={{ fontWeight: '600', color: '#0f172a', marginBottom: '4px' }}>
                      {enrollment.courseId?.title || 'Course'}
                    </div>
                    <div style={{ fontSize: '14px', color: '#64748b' }}>
                      Progress: {enrollment.progressPercentage || 0}%
                    </div>
                  </div>
                  <button 
                    className="admin-btn admin-btn-primary"
                    onClick={() => window.location.href = `/student/course/${enrollment.courseId._id}`}
                    style={{ padding: '8px 16px', fontSize: '14px' }}
                  >
                    Continue
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.3 }}>📚</div>
              <div style={{ fontSize: '16px', color: '#64748b', marginBottom: '16px' }}>
                No active courses
              </div>
              <button 
                className="admin-btn admin-btn-primary"
                onClick={() => window.location.href = '/student/browse-courses'}
              >
                Browse Courses
              </button>
            </div>
          )}
        </div>

        {/* Learning Streak */}
        <div className="admin-card">
          <h3 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#0f172a',
            marginBottom: '20px'
          }}>
            Learning Streak
          </h3>
          
          <div style={{
            textAlign: 'center',
            padding: '20px'
          }}>
            <div style={{
              fontSize: '48px',
              fontWeight: '700',
              color: '#f59e0b',
              marginBottom: '8px'
            }}>
              🔥 {dashboardData.learningStreak}
            </div>
            <div style={{ fontSize: '14px', color: '#64748b' }}>
              Day{dashboardData.learningStreak !== 1 ? 's' : ''} in a row
            </div>
          </div>
          
          <div style={{
            marginTop: '16px',
            padding: '12px',
            background: '#fef3c7',
            border: '1px solid #fde68a',
            borderRadius: '6px',
            fontSize: '12px',
            color: '#92400e',
            textAlign: 'center'
          }}>
            Keep up the great work! Stay consistent with your learning.
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="admin-card">
        <h3 style={{
          fontSize: '18px',
          fontWeight: '600',
          color: '#0f172a',
          marginBottom: '20px'
        }}>
          Quick Links
        </h3>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px'
        }}>
          <button 
            className="admin-btn admin-btn-outline"
            onClick={() => window.location.href = '/student/courses'}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}
          >
            📚 My Courses
          </button>
          
          <button 
            className="admin-btn admin-btn-outline"
            onClick={() => window.location.href = '/student/assignments'}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}
          >
            📝 Assignments
          </button>
          
          <button 
            className="admin-btn admin-btn-outline"
            onClick={() => window.location.href = '/student/progress'}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}
          >
            📊 My Progress
          </button>
          
          <button 
            className="admin-btn admin-btn-outline"
            onClick={() => window.location.href = '/student/browse-courses'}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}
          >
            🔍 Browse Courses
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
