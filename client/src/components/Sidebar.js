import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const Sidebar = ({ userRole: propUserRole }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const userRole = propUserRole || localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).role : null;

  const menuItems = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/admin/pending-users', label: 'Pending Approvals', icon: '⏳' },
    { path: '/admin/teacher-appraisals', label: 'Teacher Appraisals', icon: '📝' },
    { path: '/admin/teachers', label: 'Manage Teachers', icon: '👨‍🏫' },
    { path: '/admin/students', label: 'Manage Students', icon: '👨‍🎓' },
    { path: '/admin/courses', label: 'Manage Courses', icon: '📚' },
    { path: '/admin/appraisals', label: 'Appraisals', icon: '📈' },
    { path: '/admin/import', label: 'Import Users', icon: '📥' },
  ];

  const teacherMenuItems = [
    { path: '/teacher/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/teacher/courses', label: 'My Courses', icon: '📚' },
    { path: '/teacher/create-course', label: 'Create Course', icon: '➕' },
    { path: '/teacher/assignments', label: 'Assignments', icon: '📝' },
    { path: '/teacher/innovations', label: 'Innovations', icon: '💡' },
    { path: '/teacher/appraisal', label: 'My Appraisal', icon: '📊' },
  ];

  const studentMenuItems = [
    { path: '/student/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/student/courses', label: 'My Courses', icon: '📚' },
    { path: '/student/assignments', label: 'Assignments', icon: '📝' },
    { path: '/student/progress', label: 'My Progress', icon: '📈' },
    { path: '/student/browse-courses', label: 'Browse Courses', icon: '🔍' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    // Force a page reload to ensure auth state is reset
    window.location.href = '/';
  };

  return (
    <div className="admin-sidebar">
      <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0' }}>
        <h2 style={{ 
          fontSize: '20px', 
          fontWeight: '700', 
          color: '#0f172a',
          margin: 0 
        }}>
          Faculty Elevate
        </h2>
        <p style={{ 
          fontSize: '12px', 
          color: '#64748b', 
          margin: '4px 0 0 0' 
        }}>
          {userRole === 'admin' ? 'Admin Panel' : userRole === 'teacher' ? 'Teacher Panel' : 'Student Panel'}
        </p>
      </div>

      <nav style={{ padding: '16px 0' }}>
        {(userRole === 'admin' ? menuItems : userRole === 'teacher' ? teacherMenuItems : studentMenuItems).map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            style={{
              width: '100%',
              padding: '12px 24px',
              border: 'none',
              background: location.pathname === item.path ? '#f0f9ff' : 'transparent',
              color: location.pathname === item.path ? '#2563eb' : '#64748b',
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: location.pathname === item.path ? '600' : '400',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}
            onMouseEnter={(e) => {
              if (location.pathname !== item.path) {
                e.target.style.background = '#f8fafc';
                e.target.style.color = '#0f172a';
              }
            }}
            onMouseLeave={(e) => {
              if (location.pathname !== item.path) {
                e.target.style.background = 'transparent';
                e.target.style.color = '#64748b';
              }
            }}
          >
            <span style={{ fontSize: '16px' }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div style={{ 
        position: 'absolute', 
        bottom: '24px', 
        left: '24px', 
        right: '24px' 
      }}>
        <button
          onClick={handleLogout}
          style={{
            width: '75%',
            padding: '12px 24px',
            border: '1px solid #e2e8f0',
            background: '#ffffff',
            color: '#ef4444',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            transition: 'all 0.2s ease',
            textAlign: 'left',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}
          onMouseEnter={(e) => {
            e.target.style.background = '#fef2f2';
            e.target.style.borderColor = '#fecaca';
          }}
          onMouseLeave={(e) => {
            e.target.style.background = '#ffffff';
            e.target.style.borderColor = '#e2e8f0';
          }}
        >
          <span style={{ fontSize: '16px' }}>🚪</span>
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
