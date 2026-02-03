import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import './student.css';

const CourseDetails = () => {
  const { courseId } = useParams();
  const [courseData, setCourseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('lessons');

  const fetchCourseData = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/student/course/${courseId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setCourseData(data.data);
      }
    } catch (error) {
      console.error('Error fetching course data:', error);
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    fetchCourseData();
  }, [fetchCourseData]);

  const completeLesson = async (lessonId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/student/progress/course/${courseId}/complete-lesson`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ lessonId })
      });
      
      if (response.ok) {
        fetchCourseData(); // Refresh data
      }
    } catch (error) {
      console.error('Error completing lesson:', error);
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
        <div style={{ fontSize: '16px', color: '#64748b' }}>Loading course details...</div>
      </div>
    );
  }

  if (!courseData) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>📚</div>
        <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
          Course not found
        </div>
        <div style={{ fontSize: '14px', color: '#64748b' }}>
          The requested course could not be found or you don't have access to view it.
        </div>
      </div>
    );
  }

  const { course, enrollment, progress } = courseData;

  // Mock data for lessons, videos, assignments, quizzes
  const mockLessons = [
    { id: 'lesson1', title: 'Introduction to Course', duration: '15 min', completed: false },
    { id: 'lesson2', title: 'Getting Started', duration: '20 min', completed: false },
    { id: 'lesson3', title: 'Basic Concepts', duration: '25 min', completed: false },
    { id: 'lesson4', title: 'Advanced Topics', duration: '30 min', completed: false }
  ];

  const mockVideos = [
    { id: 'video1', title: 'Welcome Video', duration: '10:30', watched: false },
    { id: 'video2', title: 'Module 1 Overview', duration: '15:45', watched: false },
    { id: 'video3', title: 'Practical Demonstration', duration: '22:10', watched: false }
  ];

  const mockAssignments = [
    { id: 'assign1', title: 'First Assignment', dueDate: '2024-01-20', submitted: false },
    { id: 'assign2', title: 'Mid-term Project', dueDate: '2024-02-15', submitted: false }
  ];

  const mockQuizzes = [
    { id: 'quiz1', title: 'Module 1 Quiz', questions: 10, completed: false },
    { id: 'quiz2', title: 'Module 2 Quiz', questions: 15, completed: false }
  ];

  return (
    <div>
      <div className="admin-header">
        <div>
          <h1 className="admin-title">{course.title}</h1>
          <p className="admin-subtitle">{course.description}</p>
        </div>
        <button 
          className="admin-btn admin-btn-outline"
          onClick={() => window.location.href = '/student/courses'}
        >
          ← Back to Courses
        </button>
      </div>

      {/* Progress Bar */}
      <div className="admin-card" style={{ marginBottom: '24px' }}>
        <div style={{ marginBottom: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '14px', fontWeight: '500', color: '#374151' }}>
              Course Progress
            </span>
            <span style={{ fontSize: '14px', color: '#64748b' }}>
              {progress?.overallProgress || 0}%
            </span>
          </div>
        </div>
        <div style={{
          height: '8px',
          background: '#e2e8f0',
          borderRadius: '4px',
          overflow: 'hidden'
        }}>
          <div style={{
            width: `${progress?.overallProgress || 0}%`,
            height: '100%',
            background: '#3b82f6',
            borderRadius: '4px',
            transition: 'width 0.3s ease'
          }}></div>
        </div>
      </div>

      {/* Course Info */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div className="admin-card">
          <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>
            Instructor
          </div>
          <div style={{ fontSize: '16px', fontWeight: '600', color: '#0f172a' }}>
            {course.createdBy?.name || 'Instructor'}
          </div>
        </div>
        
        <div className="admin-card">
          <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>
            Department
          </div>
          <div style={{ fontSize: '16px', fontWeight: '600', color: '#0f172a' }}>
            {course.department}
          </div>
        </div>
        
        <div className="admin-card">
          <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>
            Status
          </div>
          <div style={{ fontSize: '16px', fontWeight: '600', color: '#22c55e' }}>
            {enrollment.status}
          </div>
        </div>
        
        <div className="admin-card">
          <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>
            Enrolled
          </div>
          <div style={{ fontSize: '16px', fontWeight: '600', color: '#0f172a' }}>
            {new Date(enrollment.enrolledAt).toLocaleDateString()}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-card">
        <div style={{
          display: 'flex',
          borderBottom: '1px solid #e2e8f0',
          marginBottom: '24px'
        }}>
          {['lessons', 'videos', 'assignments', 'quizzes'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '12px 24px',
                border: 'none',
                background: activeTab === tab ? '#f8fafc' : 'transparent',
                color: activeTab === tab ? '#2563eb' : '#64748b',
                borderBottom: activeTab === tab ? '2px solid #2563eb' : '2px solid transparent',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: activeTab === tab ? '600' : '400',
                textTransform: 'capitalize',
                transition: 'all 0.2s ease'
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === 'lessons' && (
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#0f172a', marginBottom: '20px' }}>
                Course Lessons
              </h3>
              <div style={{ display: 'grid', gap: '12px' }}>
                {mockLessons.map((lesson) => (
                  <div key={lesson.id} style={{
                    padding: '16px',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <div style={{ fontWeight: '500', color: '#0f172a', marginBottom: '4px' }}>
                        {lesson.title}
                      </div>
                      <div style={{ fontSize: '14px', color: '#64748b' }}>
                        Duration: {lesson.duration}
                      </div>
                    </div>
                    <button 
                      className="admin-btn admin-btn-primary"
                      onClick={() => completeLesson(lesson.id)}
                      style={{ padding: '8px 16px', fontSize: '14px' }}
                    >
                      Mark Complete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'videos' && (
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#0f172a', marginBottom: '20px' }}>
                Video Content
              </h3>
              <div style={{ display: 'grid', gap: '12px' }}>
                {mockVideos.map((video) => (
                  <div key={video.id} style={{
                    padding: '16px',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <div style={{ fontWeight: '500', color: '#0f172a', marginBottom: '4px' }}>
                        {video.title}
                      </div>
                      <div style={{ fontSize: '14px', color: '#64748b' }}>
                        Duration: {video.duration}
                      </div>
                    </div>
                    <button 
                      className="admin-btn admin-btn-outline"
                      style={{ padding: '8px 16px', fontSize: '14px' }}
                    >
                      Watch
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'assignments' && (
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#0f172a', marginBottom: '20px' }}>
                Assignments
              </h3>
              <div style={{ display: 'grid', gap: '12px' }}>
                {mockAssignments.map((assignment) => (
                  <div key={assignment.id} style={{
                    padding: '16px',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <div style={{ fontWeight: '500', color: '#0f172a', marginBottom: '4px' }}>
                        {assignment.title}
                      </div>
                      <div style={{ fontSize: '14px', color: '#64748b' }}>
                        Due: {new Date(assignment.dueDate).toLocaleDateString()}
                      </div>
                    </div>
                    <button 
                      className="admin-btn admin-btn-primary"
                      onClick={() => window.location.href = `/student/assignment/${assignment.id}`}
                      style={{ padding: '8px 16px', fontSize: '14px' }}
                    >
                      {assignment.submitted ? 'View' : 'Submit'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'quizzes' && (
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#0f172a', marginBottom: '20px' }}>
                Quizzes
              </h3>
              <div style={{ display: 'grid', gap: '12px' }}>
                {mockQuizzes.map((quiz) => (
                  <div key={quiz.id} style={{
                    padding: '16px',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <div style={{ fontWeight: '500', color: '#0f172a', marginBottom: '4px' }}>
                        {quiz.title}
                      </div>
                      <div style={{ fontSize: '14px', color: '#64748b' }}>
                        {quiz.questions} questions
                      </div>
                    </div>
                    <button 
                      className="admin-btn admin-btn-primary"
                      style={{ padding: '8px 16px', fontSize: '14px' }}
                    >
                      {quiz.completed ? 'Review' : 'Start'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseDetails;
