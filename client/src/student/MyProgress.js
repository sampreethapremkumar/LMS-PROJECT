import React, { useState, useEffect, useCallback } from 'react';
import './student.css';

const MyProgress = () => {
  const [progressData, setProgressData] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProgressData = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/student/progress', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setProgressData(data.data.progressData);
        setStats(data.data.stats);
      }
    } catch (error) {
      console.error('Error fetching progress data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProgressData();
  }, [fetchProgressData]);

  const getProgressColor = (percentage) => {
    if (percentage >= 80) return '#22c55e';
    if (percentage >= 60) return '#3b82f6';
    if (percentage >= 40) return '#f59e0b';
    return '#ef4444';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '400px' 
      }}>
        <div style={{ fontSize: '16px', color: '#64748b' }}>Loading progress data...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="admin-header">
        <div>
          <h1 className="admin-title">My Progress</h1>
          <p className="admin-subtitle">Track your learning journey and achievements</p>
        </div>
      </div>

      {/* Overall Stats */}
      {stats && (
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
                  Total Courses
                </div>
                <div style={{ fontSize: '32px', fontWeight: '700', color: '#0f172a' }}>
                  {stats.totalCourses}
                </div>
              </div>
              <div style={{ fontSize: '48px', opacity: 0.2 }}>📚</div>
            </div>
          </div>

          <div className="admin-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>
                  Average Progress
                </div>
                <div style={{ fontSize: '32px', fontWeight: '700', color: '#3b82f6' }}>
                  {stats.avgProgress}%
                </div>
              </div>
              <div style={{ fontSize: '48px', opacity: 0.2 }}>📊</div>
            </div>
          </div>

          <div className="admin-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>
                  Completed Assignments
                </div>
                <div style={{ fontSize: '32px', fontWeight: '700', color: '#22c55e' }}>
                  {stats.totalAssignments}
                </div>
              </div>
              <div style={{ fontSize: '48px', opacity: 0.2 }}>✅</div>
            </div>
          </div>

          <div className="admin-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>
                  Average Learning Streak
                </div>
                <div style={{ fontSize: '32px', fontWeight: '700', color: '#f59e0b' }}>
                  {stats.avgStreak} days
                </div>
              </div>
              <div style={{ fontSize: '48px', opacity: 0.2 }}>🔥</div>
            </div>
          </div>
        </div>
      )}

      {/* Course Progress Details */}
      <div className="admin-card">
        <h3 style={{
          fontSize: '18px',
          fontWeight: '600',
          color: '#0f172a',
          marginBottom: '20px'
        }}>
          Course Progress Details
        </h3>
        
        {progressData && progressData.length > 0 ? (
          <div style={{ display: 'grid', gap: '16px' }}>
            {progressData.map((progress) => (
              <div key={progress._id} style={{
                padding: '20px',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                background: '#fafafa'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <div>
                    <div style={{ fontWeight: '600', color: '#0f172a', marginBottom: '4px' }}>
                      {progress.courseId?.title || 'Course'}
                    </div>
                    {progress.courseId?.code && (
                      <div style={{ fontSize: '14px', color: '#64748b' }}>
                        {progress.courseId.code}
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '24px', fontWeight: '700', color: getProgressColor(progress.overallProgress) }}>
                      {progress.overallProgress}%
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      Overall Progress
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div style={{ marginBottom: '16px' }}>
                  <div style={{
                    height: '8px',
                    background: '#e2e8f0',
                    borderRadius: '4px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${progress.overallProgress}%`,
                      height: '100%',
                      background: getProgressColor(progress.overallProgress),
                      borderRadius: '4px',
                      transition: 'width 0.3s ease'
                    }}></div>
                  </div>
                </div>

                {/* Detailed Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
                  <div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>
                      Completed Lessons
                    </div>
                    <div style={{ fontSize: '18px', fontWeight: '600', color: '#0f172a' }}>
                      {progress.completedLessons?.length || 0}
                    </div>
                  </div>
                  
                  <div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>
                      Completed Assignments
                    </div>
                    <div style={{ fontSize: '18px', fontWeight: '600', color: '#0f172a' }}>
                      {progress.completedAssignments?.length || 0}
                    </div>
                  </div>
                  
                  <div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>
                      Completed Quizzes
                    </div>
                    <div style={{ fontSize: '18px', fontWeight: '600', color: '#0f172a' }}>
                      {progress.completedQuizzes?.length || 0}
                    </div>
                  </div>
                  
                  <div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>
                      Learning Streak
                    </div>
                    <div style={{ fontSize: '18px', fontWeight: '600', color: '#f59e0b' }}>
                      🔥 {progress.learningStreak || 0}
                    </div>
                  </div>
                </div>

                {/* Last Accessed */}
                <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                    Last Accessed: {formatDate(progress.lastAccessed)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.3 }}>📊</div>
            <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
              No progress data available
            </div>
            <div style={{ fontSize: '14px', color: '#64748b' }}>
              Start learning to see your progress here
            </div>
          </div>
        )}
      </div>

      {/* Achievements */}
      <div className="admin-card" style={{ marginTop: '24px' }}>
        <h3 style={{
          fontSize: '18px',
          fontWeight: '600',
          color: '#0f172a',
          marginBottom: '20px'
        }}>
          Achievements
        </h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div style={{
            padding: '16px',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            textAlign: 'center',
            background: '#f0fdf4'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>🎯</div>
            <div style={{ fontWeight: '600', color: '#166534', marginBottom: '4px' }}>
              First Steps
            </div>
            <div style={{ fontSize: '12px', color: '#15803d' }}>
              Complete your first lesson
            </div>
          </div>

          <div style={{
            padding: '16px',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            textAlign: 'center',
            background: '#eff6ff'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>📚</div>
            <div style={{ fontWeight: '600', color: '#1e40af', marginBottom: '4px' }}>
              Dedicated Learner
            </div>
            <div style={{ fontSize: '12px', color: '#1e3a8a' }}>
              Complete 5 assignments
            </div>
          </div>

          <div style={{
            padding: '16px',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            textAlign: 'center',
            background: '#fef3c7'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>🔥</div>
            <div style={{ fontWeight: '600', color: '#92400e', marginBottom: '4px' }}>
              On Fire
            </div>
            <div style={{ fontSize: '12px', color: '#78350f' }}>
              7-day learning streak
            </div>
          </div>

          <div style={{
            padding: '16px',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            textAlign: 'center',
            background: '#f3e8ff'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>🏆</div>
            <div style={{ fontWeight: '600', color: '#6b21a8', marginBottom: '4px' }}>
              Top Performer
            </div>
            <div style={{ fontSize: '12px', color: '#581c87' }}>
              Score 90%+ in any course
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyProgress;
