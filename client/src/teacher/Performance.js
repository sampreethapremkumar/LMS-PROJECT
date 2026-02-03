import React, { useState, useEffect, useCallback } from 'react';
import './teacher.css';

const Performance = () => {
  const [performance, setPerformance] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState({
    semester: 'Fall 2023',
    academicYear: '2023-2024'
  });
  const [loading, setLoading] = useState(true);

  const semesters = [
    'Fall 2023',
    'Spring 2024',
    'Summer 2024',
    'Fall 2024'
  ];

  const academicYears = [
    '2022-2023',
    '2023-2024',
    '2024-2025'
  ];

  const fetchPerformance = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const queryString = new URLSearchParams(selectedPeriod).toString();
      const response = await fetch(`http://localhost:5000/api/teacher/performance?${queryString}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setPerformance(data.data);
      }
    } catch (error) {
      console.error('Error fetching performance:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedPeriod]);

  useEffect(() => {
    fetchPerformance();
  }, [fetchPerformance]);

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
    return 'Needs Improvement';
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '400px' 
      }}>
        <div style={{ fontSize: '16px', color: '#64748b' }}>Loading performance data...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Performance Analytics</h1>
          <p className="admin-subtitle">Track your teaching effectiveness and LMS usage</p>
        </div>
      </div>

      {/* Period Selector */}
      <div className="admin-card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div>
            <label style={{ fontSize: '14px', fontWeight: '500', color: '#374151', marginRight: '8px' }}>
              Semester:
            </label>
            <select
              className="form-select"
              value={selectedPeriod.semester}
              onChange={(e) => setSelectedPeriod({...selectedPeriod, semester: e.target.value})}
              style={{ width: '150px' }}
            >
              {semesters.map(semester => (
                <option key={semester} value={semester}>{semester}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label style={{ fontSize: '14px', fontWeight: '500', color: '#374151', marginRight: '8px' }}>
              Academic Year:
            </label>
            <select
              className="form-select"
              value={selectedPeriod.academicYear}
              onChange={(e) => setSelectedPeriod({...selectedPeriod, academicYear: e.target.value})}
              style={{ width: '150px' }}
            >
              {academicYears.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {performance.length === 0 ? (
        <div className="admin-card">
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📊</div>
            <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
              No performance data available
            </div>
            <div style={{ fontSize: '14px', color: '#64748b' }}>
              Performance data will be available once you have teaching activity
            </div>
          </div>
        </div>
      ) : (
        performance.map((period, index) => (
          <div key={index} className="admin-card" style={{ marginBottom: '24px' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <h3 style={{
                fontSize: '18px',
                fontWeight: '600',
                color: '#0f172a'
              }}>
                {period.semester} - {period.academicYear}
              </h3>
              <div style={{
                fontSize: '14px',
                color: '#64748b'
              }}>
                Last updated: {new Date(period.lastUpdated).toLocaleDateString()}
              </div>
            </div>

            {/* Performance Scores Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '20px',
              marginBottom: '24px'
            }}>
              {/* LMS Usage Score */}
              <div style={{
                padding: '20px',
                background: '#f8fafc',
                borderRadius: '12px',
                border: '1px solid #e2e8f0'
              }}>
                <h4 style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '12px'
                }}>
                  📱 LMS Usage Score
                </h4>
                <div style={{
                  fontSize: '32px',
                  fontWeight: '700',
                  color: getScoreColor(period.lmsUsage?.overallScore || 0),
                  marginBottom: '8px',
                  textAlign: 'center'
                }}>
                  {period.lmsUsage?.overallScore || 0}
                </div>
                <div style={{
                  fontSize: '12px',
                  color: '#64748b',
                  textAlign: 'center'
                }}>
                  {getScoreGrade(period.lmsUsage?.overallScore || 0)}
                </div>
                
                <div style={{ marginTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: '#374151', marginBottom: '8px' }}>
                    Detailed Metrics:
                  </div>
                  <div style={{ display: 'grid', gap: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Logins:</span>
                      <span style={{ fontWeight: '600' }}>{period.lmsUsage?.loginCount || 0}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Content Uploads:</span>
                      <span style={{ fontWeight: '600' }}>{period.lmsUsage?.contentUploads || 0}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Student Interactions:</span>
                      <span style={{ fontWeight: '600' }}>{period.lmsUsage?.studentInteractions || 0}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Assignments Created:</span>
                      <span style={{ fontWeight: '600' }}>{period.lmsUsage?.assignmentCreations || 0}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Student Feedback Score */}
              <div style={{
                padding: '20px',
                background: '#f8fafc',
                borderRadius: '12px',
                border: '1px solid #e2e8f0'
              }}>
                <h4 style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '12px'
                }}>
                  ⭐ Student Feedback Score
                </h4>
                <div style={{
                  fontSize: '32px',
                  fontWeight: '700',
                  color: getScoreColor(period.studentFeedback?.feedbackScore || 0),
                  marginBottom: '8px',
                  textAlign: 'center'
                }}>
                  {period.studentFeedback?.feedbackScore || 0}
                </div>
                <div style={{
                  fontSize: '12px',
                  color: '#64748b',
                  textAlign: 'center'
                }}>
                  {getScoreGrade(period.studentFeedback?.feedbackScore || 0)}
                </div>
                
                <div style={{ marginTop: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Average Rating:</span>
                    <span style={{ fontWeight: '600' }}>
                      {period.studentFeedback?.averageRating?.toFixed(1) || '0.0'}/5.0
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Total Reviews:</span>
                    <span style={{ fontWeight: '600' }}>{period.studentFeedback?.totalReviews || 0}</span>
                  </div>
                </div>
              </div>

              {/* Course Engagement Score */}
              <div style={{
                padding: '20px',
                background: '#f8fafc',
                borderRadius: '12px',
                border: '1px solid #e2e8f0'
              }}>
                <h4 style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '12px'
                }}>
                  📚 Course Engagement Score
                </h4>
                <div style={{
                  fontSize: '32px',
                  fontWeight: '700',
                  color: getScoreColor(period.courseEngagement?.engagementScore || 0),
                  marginBottom: '8px',
                  textAlign: 'center'
                }}>
                  {period.courseEngagement?.engagementScore || 0}
                </div>
                <div style={{
                  fontSize: '12px',
                  color: '#64748b',
                  textAlign: 'center'
                }}>
                  {getScoreGrade(period.courseEngagement?.engagementScore || 0)}
                </div>
                
                <div style={{ marginTop: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Active Courses:</span>
                    <span style={{ fontWeight: '600' }}>{period.courseEngagement?.activeCourses || 0}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Total Students:</span>
                    <span style={{ fontWeight: '600' }}>{period.courseEngagement?.totalStudents || 0}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Avg Completion:</span>
                    <span style={{ fontWeight: '600' }}>
                      {period.courseEngagement?.averageCompletion?.toFixed(1) || '0.0'}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Innovation Score */}
              <div style={{
                padding: '20px',
                background: '#f8fafc',
                borderRadius: '12px',
                border: '1px solid #e2e8f0'
              }}>
                <h4 style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '12px'
                }}>
                  💡 Innovation Score
                </h4>
                <div style={{
                  fontSize: '32px',
                  fontWeight: '700',
                  color: getScoreColor(period.innovationScore || 0),
                  marginBottom: '8px',
                  textAlign: 'center'
                }}>
                  {period.innovationScore || 0}
                </div>
                <div style={{
                  fontSize: '12px',
                  color: '#64748b',
                  textAlign: 'center'
                }}>
                  {getScoreGrade(period.innovationScore || 0)}
                </div>
                
                <div style={{ marginTop: '16px', fontSize: '12px', color: '#64748b' }}>
                  Based on approved innovations and their contribution to teaching excellence
                </div>
              </div>
            </div>

            {/* Overall Performance Score */}
            <div style={{
              gridColumn: '1 / -1',
              padding: '24px',
              background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
              borderRadius: '12px',
              textAlign: 'center',
              color: '#ffffff'
            }}>
              <h4 style={{
                fontSize: '16px',
                fontWeight: '600',
                marginBottom: '12px'
              }}>
                🏆 Total Performance Score
              </h4>
              <div style={{
                fontSize: '48px',
                fontWeight: '700',
                marginBottom: '8px'
              }}>
                {period.totalPerformanceScore || 0}
              </div>
              <div style={{
                fontSize: '14px',
                opacity: 0.9
              }}>
                Combined score from all performance metrics
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default Performance;
