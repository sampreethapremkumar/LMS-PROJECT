import React from 'react';

const ProgressBar = ({ 
  value, 
  max = 100, 
  color = '#2563eb', 
  label, 
  showPercentage = true,
  size = 'medium' // small, medium, large
}) => {
  const percentage = Math.min((value / max) * 100, 100);
  
  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return { height: '8px', fontSize: '12px' };
      case 'large':
        return { height: '24px', fontSize: '16px' };
      default:
        return { height: '16px', fontSize: '14px' };
    }
  };

  const sizeStyles = getSizeStyles();

  return (
    <div>
      {label && (
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '8px'
        }}>
          <span style={{
            fontSize: sizeStyles.fontSize,
            fontWeight: '500',
            color: '#374151'
          }}>
            {label}
          </span>
          {showPercentage && (
            <span style={{
              fontSize: sizeStyles.fontSize,
              fontWeight: '600',
              color: '#0f172a'
            }}>
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      )}
      
      <div style={{
        width: '100%',
        height: sizeStyles.height,
        backgroundColor: '#f3f4f6',
        borderRadius: '8px',
        overflow: 'hidden',
        position: 'relative'
      }}>
        <div
          style={{
            width: `${percentage}%`,
            height: '100%',
            backgroundColor: color,
            borderRadius: '8px',
            transition: 'width 0.3s ease',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          {/* Animated shine effect */}
          <div style={{
            position: 'absolute',
            top: '0',
            left: '-100%',
            width: '100%',
            height: '100%',
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
            animation: 'shine 2s infinite'
          }} />
        </div>
      </div>
      
      <style jsx>{`
        @keyframes shine {
          0% { left: -100%; }
          100% { left: 100%; }
        }
      `}</style>
    </div>
  );
};

export default ProgressBar;
