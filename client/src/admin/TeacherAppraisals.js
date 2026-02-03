import React, { useState, useEffect } from 'react';
import './admin.css';

const TeacherAppraisals = () => {
  const [teachers, setTeachers] = useState([]);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [studentPerformance, setStudentPerformance] = useState([]);
  const [appraisalData, setAppraisalData] = useState({
    courseCompletion: 0,
    studentEngagement: 0,
    studentFeedback: 0,
    researchInnovation: 0,
    totalScore: 0,
    comments: ''
  });
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/admin/teachers', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setTeachers(data.data);
      }
    } catch (error) {
      console.error('Error fetching teachers:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentPerformance = async (teacherId) => {
    try {
      const token = localStorage.getItem('token');

      // Fetch registered students' performance data for this teacher
      const response = await fetch(`http://localhost:5000/api/admin/teacher-student-performance/${teacherId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        const studentData = data.data;

        setStudentPerformance(studentData);

        // Calculate initial appraisal scores based on actual student performance
        if (studentData.length > 0) {
          const avgGrade = studentData.reduce((sum, student) => {
            const gradePoints = { 'A': 4, 'A-': 3.7, 'B+': 3.3, 'B': 3, 'B-': 2.7, 'C+': 2.3, 'C': 2 };
            const grade = student.grade.split('')[0];
            return sum + (gradePoints[grade] || 2);
          }, 0) / studentData.length;

          const avgAttendance = studentData.reduce((sum, student) => sum + (student.attendance || 0), 0) / studentData.length;
          const avgAssignments = studentData.reduce((sum, student) => sum + (student.assignments || 0), 0) / studentData.length;
          const avgFeedback = studentData.reduce((sum, student) => sum + (student.feedback || 0), 0) / studentData.length;
          const avgEngagement = studentData.reduce((sum, student) => sum + (student.engagement || 0), 0) / studentData.length;

          // Convert to appraisal metrics
          const courseCompletion = Math.round((avgGrade / 4) * 100);
          const studentEngagement = Math.round(avgEngagement);
          const studentFeedback = Math.round(avgFeedback * 10) / 10; // Round to 1 decimal place
          const researchInnovation = 15; // This could come from teacher's innovation records

          const totalScore = Math.round((courseCompletion + studentEngagement + (studentFeedback * 20) + researchInnovation) / 4);

          setAppraisalData({
            courseCompletion,
            studentEngagement,
            studentFeedback,
            researchInnovation,
            totalScore,
            comments: ''
          });
        } else {
          // No students found
          setStudentPerformance([]);
          setAppraisalData({
            courseCompletion: 0,
            studentEngagement: 0,
            studentFeedback: 0,
            researchInnovation: 15,
            totalScore: 15,
            comments: 'No student performance data available for evaluation.'
          });
        }
      } else {
        console.error('Failed to fetch student performance data');
        // Fallback to empty data
        setStudentPerformance([]);
        setAppraisalData({
          courseCompletion: 0,
          studentEngagement: 0,
          studentFeedback: 0,
          researchInnovation: 15,
          totalScore: 15,
          comments: 'Unable to load student performance data.'
        });
      }

    } catch (error) {
      console.error('Error fetching student performance:', error);
      // Fallback to empty data
      setStudentPerformance([]);
      setAppraisalData({
        courseCompletion: 0,
        studentEngagement: 0,
        studentFeedback: 0,
        researchInnovation: 15,
        totalScore: 15,
        comments: 'Error loading student performance data.'
      });
    }
  };

  const handleTeacherSelect = (teacher) => {
    setSelectedTeacher(teacher);
    fetchStudentPerformance(teacher._id);
    setShowModal(true);
  };

  const handleAppraisalSubmit = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/teacher-appraisal/${selectedTeacher._id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...appraisalData,
          period: 'Fall 2023',
          academicYear: '2023-2024'
        })
      });

      if (response.ok) {
        alert('Teacher appraisal updated successfully!');
        setShowModal(false);
        setSelectedTeacher(null);
      }
    } catch (error) {
      console.error('Error submitting appraisal:', error);
      alert('Error updating appraisal. Please try again.');
    }
  };

  const getGradeColor = (grade) => {
    if (grade.startsWith('A')) return '#22c55e';
    if (grade.startsWith('B')) return '#facc15';
    if (grade.startsWith('C')) return '#f97316';
    return '#ef4444';
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '400px'
      }}>
        <div style={{ fontSize: '16px', color: '#64748b' }}>Loading teachers...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Teacher Appraisals</h1>
          <p className="admin-subtitle">Evaluate teachers based on student performance data</p>
        </div>
      </div>

      <div className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Credits</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {teachers.map((teacher) => (
              <tr key={teacher._id}>
                <td>{teacher.name}</td>
                <td>{teacher.email}</td>
                <td>{teacher.department}</td>
                <td>{teacher.credits || 0}</td>
                <td>
                  <span className={`status-badge status-${teacher.status}`}>
                    {teacher.status}
                  </span>
                </td>
                <td>
                  <button
                    className="admin-btn admin-btn-primary"
                    onClick={() => handleTeacherSelect(teacher)}
                  >
                    Evaluate Performance
                  </button>
                </td>
              </tr>
            ))}
            {teachers.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', color: '#64748b' }}>
                  No teachers found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Appraisal Modal */}
      {showModal && selectedTeacher && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '900px', maxHeight: '90vh', overflow: 'auto' }}>
            <div className="modal-header">
              <h3 className="modal-title">
                Evaluate: {selectedTeacher.name}
              </h3>
              <button
                className="modal-close"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>

            <div style={{ padding: '20px' }}>
              {/* Student Performance Data */}
              <div style={{ marginBottom: '30px' }}>
                <h4 style={{ fontSize: '18px', fontWeight: '600', color: '#0f172a', marginBottom: '16px' }}>
                  Student Performance Data
                </h4>
                <div style={{ overflowX: 'auto' }}>
                  <table className="admin-table" style={{ minWidth: '600px' }}>
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Course</th>
                        <th>Grade</th>
                        <th>Attendance</th>
                        <th>Assignments</th>
                        <th>Feedback</th>
                        <th>Engagement</th>
                      </tr>
                    </thead>
                    <tbody>
                      {studentPerformance.map((student) => (
                        <tr key={student.id}>
                          <td>{student.name}</td>
                          <td>{student.course}</td>
                          <td>
                            <span style={{
                              fontWeight: '600',
                              color: getGradeColor(student.grade),
                              background: `${getGradeColor(student.grade)}20`,
                              padding: '4px 8px',
                              borderRadius: '4px'
                            }}>
                              {student.grade}
                            </span>
                          </td>
                          <td>{student.attendance}%</td>
                          <td>{student.assignments}%</td>
                          <td>⭐{student.feedback}</td>
                          <td>{student.engagement}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Appraisal Form */}
              <div>
                <h4 style={{ fontSize: '18px', fontWeight: '600', color: '#0f172a', marginBottom: '16px' }}>
                  Appraisal Scores
                </h4>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '20px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                      Course Completion (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      className="form-input"
                      value={appraisalData.courseCompletion}
                      onChange={(e) => setAppraisalData({...appraisalData, courseCompletion: parseInt(e.target.value) || 0})}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                      Student Engagement (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      className="form-input"
                      value={appraisalData.studentEngagement}
                      onChange={(e) => setAppraisalData({...appraisalData, studentEngagement: parseInt(e.target.value) || 0})}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                      Student Feedback (1-5)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="5"
                      step="0.1"
                      className="form-input"
                      value={appraisalData.studentFeedback}
                      onChange={(e) => setAppraisalData({...appraisalData, studentFeedback: parseFloat(e.target.value) || 0})}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                      Research & Innovation
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="20"
                      className="form-input"
                      value={appraisalData.researchInnovation}
                      onChange={(e) => setAppraisalData({...appraisalData, researchInnovation: parseInt(e.target.value) || 0})}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                    Total Score (Auto-calculated)
                  </label>
                  <div style={{
                    fontSize: '24px',
                    fontWeight: '700',
                    color: '#2563eb',
                    padding: '12px',
                    background: '#f0f9ff',
                    borderRadius: '8px',
                    textAlign: 'center'
                  }}>
                    {appraisalData.totalScore}/100
                  </div>
                </div>

                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                    Comments
                  </label>
                  <textarea
                    className="form-input"
                    rows="4"
                    value={appraisalData.comments}
                    onChange={(e) => setAppraisalData({...appraisalData, comments: e.target.value})}
                    placeholder="Add any additional comments about the teacher's performance..."
                  />
                </div>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                  <button
                    className="admin-btn admin-btn-outline"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    className="admin-btn admin-btn-success"
                    onClick={handleAppraisalSubmit}
                  >
                    Submit Appraisal
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherAppraisals;