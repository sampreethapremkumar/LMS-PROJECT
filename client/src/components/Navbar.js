import React from 'react';

const Navbar = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const getDashboardTitle = () => {
    switch (user.role) {
      case 'admin':
        return 'Admin Dashboard';
      case 'teacher':
        return 'Teacher Dashboard';
      case 'student':
        return 'Student Dashboard';
      default:
        return 'Dashboard';
    }
  };

  return (
    <header style={{
      background: '#ffffff',
      borderBottom: '1px solid #e2e8f0',
      padding: '16px 32px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
    }}>
      <div>
        <h1 style={{
          fontSize: '24px',
          fontWeight: '600',
          color: '#0f172a',
          margin: 0
        }}>
          {getDashboardTitle()}
        </h1>
        <p style={{
          fontSize: '14px',
          color: '#64748b',
          margin: '4px 0 0 0'
        }}>
          Faculty Upgradation ERP
        </p>
      </div>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '16px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '8px 16px',
          background: '#f8fafc',
          borderRadius: '8px',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: '#2563eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            fontWeight: '600',
            fontSize: '14px'
          }}>
            {user.email ? user.email.charAt(0).toUpperCase() : 'A'}
          </div>
          <div>
            <div style={{
              fontSize: '14px',
              fontWeight: '500',
              color: '#0f172a',
              lineHeight: '1.2'
            }}>
              {user.email || 'Admin User'}
            </div>
            <div style={{
              fontSize: '12px',
              color: '#64748b',
              lineHeight: '1.2'
            }}>
              Administrator
            </div>
          </div>
        </div>

        <button
          onClick={() => window.location.reload()}
          style={{
            padding: '8px',
            border: '1px solid #e2e8f0',
            background: '#ffffff',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '16px',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.background = '#f8fafc';
          }}
          onMouseLeave={(e) => {
            e.target.style.background = '#ffffff';
          }}
          title="Refresh"
        >
          🔄
        </button>
      </div>
    </header>
  );
};

export default Navbar;
