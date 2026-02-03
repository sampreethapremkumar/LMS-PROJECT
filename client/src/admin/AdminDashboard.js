import React, { useState, useEffect } from 'react';
import StatCard from '../components/StatCard';
import ProgressBar from '../components/ProgressBar';
import './admin.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalTeachers: 0,
    totalStudents: 0,
    publishedCourses: 0,
    totalEnrollments: 0,
    facultyByDept: [],
    innovationRequests: {
      pending: 0,
      approved: 0,
      approvalRate: 0
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/admin/dashboard', {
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
          <h1 className="admin-title">Dashboard Overview</h1>
          <p className="admin-subtitle">Monitor your faculty upgradation system at a glance</p>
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
          title="Total Teachers"
          value={stats.totalTeachers}
          icon="👨‍🏫"
          color="#2563eb"
          trend={{ type: 'up', value: 12 }}
        />
        <StatCard
          title="Total Students"
          value={stats.totalStudents}
          icon="👨‍🎓"
          color="#22c55e"
          trend={{ type: 'up', value: 8 }}
        />
        <StatCard
          title="Published Courses"
          value={stats.publishedCourses}
          icon="📚"
          color="#a855f7"
          trend={{ type: 'up', value: 5 }}
        />
        <StatCard
          title="Total Enrollments"
          value={stats.totalEnrollments}
          icon="📝"
          color="#facc15"
          trend={{ type: 'up', value: 15 }}
        />
      </div>

      {/* Secondary Sections */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '24px'
      }}>
        {/* Faculty by Department */}
        <div className="admin-card">
          <h3 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#0f172a',
            marginBottom: '20px'
          }}>
            Faculty by Department
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {stats.facultyByDept.map((dept, index) => (
              <div key={index} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span style={{ fontSize: '14px', color: '#374151' }}>
                  {dept._id || 'Unknown Department'}
                </span>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <ProgressBar
                    value={dept.count}
                    max={Math.max(...stats.facultyByDept.map(d => d.count))}
                    color="#2563eb"
                    size="small"
                    showPercentage={false}
                  />
                  <span style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#0f172a',
                    minWidth: '30px',
                    textAlign: 'right'
                  }}>
                    {dept.count}
                  </span>
                </div>
              </div>
            ))}
            {stats.facultyByDept.length === 0 && (
              <div style={{
                textAlign: 'center',
                color: '#64748b',
                fontSize: '14px',
                padding: '20px'
              }}>
                No department data available
              </div>
            )}
          </div>
        </div>

        {/* Innovation Requests */}
        <div className="admin-card">
          <h3 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#0f172a',
            marginBottom: '20px'
          }}>
            Innovation Requests
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
            <div style={{
              padding: '16px',
              background: '#fef3c7',
              borderRadius: '12px',
              border: '1px solid #fde68a'
            }}>
              <div style={{
                fontSize: '24px',
                fontWeight: '700',
                color: '#92400e',
                marginBottom: '4px'
              }}>
                {stats.innovationRequests.pending}
              </div>
              <div style={{ fontSize: '14px', color: '#92400e' }}>Pending</div>
            </div>
            
            <div style={{
              padding: '16px',
              background: '#dcfce7',
              borderRadius: '12px',
              border: '1px solid #bbf7d0'
            }}>
              <div style={{
                fontSize: '24px',
                fontWeight: '700',
                color: '#166534',
                marginBottom: '4px'
              }}>
                {stats.innovationRequests.approved}
              </div>
              <div style={{ fontSize: '14px', color: '#166534' }}>Approved</div>
            </div>
          </div>

          <div>
            <ProgressBar
              value={stats.innovationRequests.approvalRate}
              label="Approval Rate"
              color="#22c55e"
              size="medium"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
