import React from 'react';

const StatCard = ({ title, value, icon, color = '#2563eb', trend = null }) => {
  const getBackgroundStyle = () => {
    const lightColors = {
      '#2563eb': '#eff6ff',
      '#22c55e': '#f0fdf4',
      '#a855f7': '#faf5ff',
      '#facc15': '#fefce8',
      '#ef4444': '#fef2f2'
    };
    return lightColors[color] || '#f8fafc';
  };

  return (
    <div className="admin-card" style={{
      background: '#ffffff',
      border: '1px solid #f1f5f9',
      transition: 'all 0.2s ease'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-2px)';
      e.currentTarget.style.boxShadow = '0 8px 30px rgba(0, 0, 0, 0.12)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '16px'
      }}>
        <div style={{
          width: '48px',
          height: '48px',
          borderRadius: '12px',
          background: getBackgroundStyle(),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '20px'
        }}>
          {icon}
        </div>
        {trend && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '12px',
            fontWeight: '500',
            color: trend.type === 'up' ? '#22c55e' : '#ef4444'
          }}>
            <span>{trend.type === 'up' ? '📈' : '📉'}</span>
            {trend.value}%
          </div>
        )}
      </div>

      <div>
        <div style={{
          fontSize: '28px',
          fontWeight: '700',
          color: '#0f172a',
          lineHeight: '1.2',
          marginBottom: '4px'
        }}>
          {value.toLocaleString()}
        </div>
        <div style={{
          fontSize: '14px',
          color: '#64748b',
          fontWeight: '400'
        }}>
          {title}
        </div>
      </div>
    </div>
  );
};

export default StatCard;
