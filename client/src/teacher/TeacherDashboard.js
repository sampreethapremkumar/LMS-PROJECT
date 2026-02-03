import React, { useState, useEffect } from 'react';
import StatCard from '../components/StatCard';
import ProgressBar from '../components/ProgressBar';
import './teacher.css';

const TeacherDashboard = () => {
  const [stats, setStats] = useState({
    totalCourses: 0,
    pendingCourses: 0,
    totalAssignments: 0,
    publishedAssignments: 0,
    totalInnovations: 0,
    pendingInnovations: 0,
    lmsUsageScore: 0,
    studentFeedbackScore: 0,
    innovationScore: 0,
    isIncentiveEligible: false
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/teacher/dashboard', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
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
        <div style={{ fontSize: '16px', color: '#64748b' }}>Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Teacher Dashboard</h1>
          <p className="admin-subtitle">Track your teaching performance and innovations</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '24px',
        marginBottom: '32px'
      }}>
        <StatCard
          title="Total Courses Created"
          value={stats.totalCourses}
          icon="📚"
          color="#2563eb"
        />
        <StatCard
          title="Courses Pending Approval"
          value={stats.pendingCourses}
          icon="⏳"
          color="#facc15"
        />
        <StatCard
          title="Total Assignments"
          value={stats.totalAssignments}
          icon="📝"
          color="#22c55e"
        />
        <StatCard
          title="Published Assignments"
          value={stats.publishedAssignments}
          icon="✅"
          color="#22c55e"
        />
        <StatCard
          title="Innovation Submissions"
          value={stats.totalInnovations}
          icon="💡"
          color="#a855f7"
        />
        <StatCard
          title="Pending Innovations"
          value={stats.pendingInnovations}
          icon="🔄"
          color="#facc15"
        />
      </div>

      {/* Performance Metrics */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '24px'
      }}>
        {/* Performance Scores */}
        <div className="admin-card">
          <h3 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#0f172a',
            marginBottom: '20px'
          }}>
            Performance Scores
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '8px'
              }}>
                <span style={{ fontSize: '14px', color: '#374151' }}>
                  LMS Usage Score
                </span>
                <span style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#0f172a'
                }}>
                  {stats.lmsUsageScore}
                </span>
              </div>
              <ProgressBar
                value={stats.lmsUsageScore}
                max={100}
                color="#2563eb"
                size="small"
              />
            </div>

            <div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '8px'
              }}>
                <span style={{ fontSize: '14px', color: '#374151' }}>
                  Student Feedback Score
                </span>
                <span style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#0f172a'
                }}>
                  {stats.studentFeedbackScore}
                </span>
              </div>
              <ProgressBar
                value={stats.studentFeedbackScore}
                max={100}
                color="#22c55e"
                size="small"
              />
            </div>

            <div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '8px'
              }}>
                <span style={{ fontSize: '14px', color: '#374151' }}>
                  Innovation Score
                </span>
                <span style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#0f172a'
                }}>
                  {stats.innovationScore}
                </span>
              </div>
              <ProgressBar
                value={stats.innovationScore}
                max={100}
                color="#a855f7"
                size="small"
              />
            </div>
          </div>
        </div>

        {/* Incentive Eligibility */}
        <div className="admin-card">
          <h3 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#0f172a',
            marginBottom: '20px'
          }}>
            Incentive Eligibility
          </h3>
          
          <div style={{
            padding: '20px',
            borderRadius: '12px',
            textAlign: 'center',
            background: stats.isIncentiveEligible ? '#f0fdf4' : '#fef2f2',
            border: `2px solid ${stats.isIncentiveEligible ? '#bbf7d0' : '#fecaca'}`
          }}>
            <div style={{
              fontSize: '48px',
              marginBottom: '12px'
            }}>
              {stats.isIncentiveEligible ? '✅' : '❌'}
            </div>
            <div style={{
              fontSize: '20px',
              fontWeight: '700',
              marginBottom: '8px',
              color: stats.isIncentiveEligible ? '#166534' : '#991b1b'
            }}>
              {stats.isIncentiveEligible ? 'Eligible' : 'Not Eligible'}
            </div>
            <div style={{
              fontSize: '14px',
              color: stats.isIncentiveEligible ? '#15803d' : '#7f1d1d'
            }}>
              {stats.isIncentiveEligible 
                ? 'You qualify for performance incentives this semester'
                : 'Continue improving your performance to qualify for incentives'
              }
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="admin-card" style={{ marginTop: '24px' }}>
        <h3 style={{
          fontSize: '18px',
          fontWeight: '600',
          color: '#0f172a',
          marginBottom: '20px'
        }}>
          Quick Actions
        </h3>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px'
        }}>
          <button
            className="admin-btn admin-btn-primary"
            onClick={() => window.location.href = '/teacher/courses'}
            style={{ padding: '16px', fontSize: '16px' }}
          >
            📚 Manage Courses
          </button>
          <button
            className="admin-btn admin-btn-secondary"
            onClick={() => window.location.href = '/teacher/create-course'}
            style={{ padding: '16px', fontSize: '16px' }}
          >
            ➕ Create New Course
          </button>
          <button
            className="admin-btn admin-btn-outline"
            onClick={() => window.location.href = '/teacher/innovations'}
            style={{ padding: '16px', fontSize: '16px' }}
          >
            💡 Submit Innovation
          </button>
          <button
            className="admin-btn admin-btn-outline"
            onClick={() => window.location.href = '/teacher/appraisal'}
            style={{ padding: '16px', fontSize: '16px' }}
          >
            📊 View Appraisal
          </button>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
