import React, { useState, useEffect, useCallback } from 'react';
import './admin.css';

const Appraisals = () => {
  const [appraisals, setAppraisals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    month: new Date().toLocaleString('default', { month: 'long' }),
    year: new Date().getFullYear()
  });

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  const fetchAppraisals = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const queryString = new URLSearchParams(filters).toString();
      const response = await fetch(`http://localhost:5000/api/admin/appraisals?${queryString}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setAppraisals(data.data);
      }
    } catch (error) {
      console.error('Error fetching appraisals:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchAppraisals();
  }, [fetchAppraisals]);

  const handleStatusUpdate = async (id, status) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/appraisals/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      
      if (response.ok) {
        fetchAppraisals();
      }
    } catch (error) {
      console.error('Error updating appraisal:', error);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 90) return '#22c55e';
    if (score >= 75) return '#facc15';
    if (score >= 60) return '#f97316';
    return '#ef4444';
  };

  const getScoreGrade = (score) => {
    if (score >= 90) return 'Excellent';
    if (score >= 75) return 'Good';
    if (score >= 60) return 'Average';
    return 'Poor';
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '400px' 
      }}>
        <div style={{ fontSize: '16px', color: '#64748b' }}>Loading appraisals...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Faculty Appraisals</h1>
          <p className="admin-subtitle">Review and manage faculty performance evaluations</p>
        </div>
      </div>

      {/* Filters */}
      <div className="admin-card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div>
            <label style={{ fontSize: '14px', fontWeight: '500', color: '#374151', marginRight: '8px' }}>
              Month:
            </label>
            <select
              className="form-select"
              value={filters.month}
              onChange={(e) => setFilters({...filters, month: e.target.value})}
              style={{ width: '150px' }}
            >
              {months.map(month => (
                <option key={month} value={month}>{month}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label style={{ fontSize: '14px', fontWeight: '500', color: '#374151', marginRight: '8px' }}>
              Year:
            </label>
            <select
              className="form-select"
              value={filters.year}
              onChange={(e) => setFilters({...filters, year: parseInt(e.target.value)})}
              style={{ width: '120px' }}
            >
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Appraisals Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
        gap: '24px'
      }}>
        {appraisals.map((appraisal) => (
          <div key={appraisal._id} className="admin-card">
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: '16px'
            }}>
              <div>
                <h3 style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#0f172a',
                  marginBottom: '4px'
                }}>
                  {appraisal.faculty?.name || 'Unknown Faculty'}
                </h3>
                <p style={{
                  fontSize: '14px',
                  color: '#64748b',
                  margin: 0
                }}>
                  {appraisal.faculty?.email} • {appraisal.faculty?.department}
                </p>
              </div>
              
              <span className={`status-badge status-${appraisal.status}`}>
                {appraisal.status}
              </span>
            </div>

            {/* Performance Score */}
            <div style={{
              background: '#f8fafc',
              padding: '16px',
              borderRadius: '12px',
              marginBottom: '16px',
              textAlign: 'center'
            }}>
              <div style={{
                fontSize: '32px',
                fontWeight: '700',
                color: getScoreColor(appraisal.performanceScore),
                marginBottom: '4px'
              }}>
                {appraisal.performanceScore}
              </div>
              <div style={{
                fontSize: '14px',
                color: '#64748b',
                fontWeight: '500'
              }}>
                {getScoreGrade(appraisal.performanceScore)}
              </div>
            </div>

            {/* Criteria Breakdown */}
            <div style={{ marginBottom: '16px' }}>
              <h4 style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '12px'
              }}>
                Performance Criteria
              </h4>
              {appraisal.criteria && Object.entries(appraisal.criteria).map(([key, value]) => (
                <div key={key} style={{ marginBottom: '8px' }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '4px'
                  }}>
                    <span style={{
                      fontSize: '13px',
                      color: '#374151',
                      textTransform: 'capitalize'
                    }}>
                      {key}
                    </span>
                    <span style={{
                      fontSize: '13px',
                      fontWeight: '600',
                      color: '#0f172a'
                    }}>
                      {value.score}/{100}
                    </span>
                  </div>
                  <div style={{
                    width: '100%',
                    height: '6px',
                    backgroundColor: '#f3f4f6',
                    borderRadius: '3px',
                    overflow: 'hidden'
                  }}>
                    <div
                      style={{
                        width: `${value.score}%`,
                        height: '100%',
                        backgroundColor: getScoreColor(value.score),
                        borderRadius: '3px',
                        transition: 'width 0.3s ease'
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Incentive Eligibility */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '16px',
              padding: '12px',
              background: appraisal.incentiveEligible ? '#f0fdf4' : '#fef2f2',
              borderRadius: '8px',
              border: `1px solid ${appraisal.incentiveEligible ? '#bbf7d0' : '#fecaca'}`
            }}>
              <div>
                <div style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: appraisal.incentiveEligible ? '#166534' : '#991b1b'
                }}>
                  {appraisal.incentiveEligible ? '✓ Incentive Eligible' : '✗ Not Eligible'}
                </div>
                {appraisal.incentiveAmount > 0 && (
                  <div style={{
                    fontSize: '12px',
                    color: appraisal.incentiveEligible ? '#166534' : '#991b1b'
                  }}>
                    Amount: ${appraisal.incentiveAmount}
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            {appraisal.status === 'pending' && (
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  className="admin-btn admin-btn-secondary"
                  onClick={() => handleStatusUpdate(appraisal._id, 'approved')}
                >
                  Approve
                </button>
                <button
                  className="admin-btn admin-btn-danger"
                  onClick={() => handleStatusUpdate(appraisal._id, 'rejected')}
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        ))}
        
        {appraisals.length === 0 && (
          <div style={{
            gridColumn: '1 / -1',
            textAlign: 'center',
            padding: '60px 20px',
            color: '#64748b'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📊</div>
            <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
              No appraisals found
            </div>
            <div style={{ fontSize: '14px' }}>
              No appraisals available for {filters.month} {filters.year}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Appraisals;
