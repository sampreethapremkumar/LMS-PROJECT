import React, { useState, useEffect } from 'react';
import './teacher.css';

const Appraisal = () => {
  const [appraisalData, setAppraisalData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('2023-2024');

  // Mock data structured according to requirements
  const mockAppraisalData = {
    appraisalPeriod: 'Fall 2023',
    sections: {
      selfAssessment: {
        score: 85,
        percentage: 85,
        weight: 25,
        weightedScore: 21.25,
        rating: 4.2,
        comments: 'Strong performance in course delivery and student engagement. Good use of LMS tools.',
        areas: [
          { name: 'Course Delivery', score: 90, maxScore: 100 },
          { name: 'LMS Usage', score: 80, maxScore: 100 },
          { name: 'Student Interaction', score: 85, maxScore: 100 }
        ]
      },
      studentFeedback: {
        score: 88,
        percentage: 88,
        weight: 35,
        weightedScore: 30.8,
        rating: 4.4,
        totalResponses: 45,
        positiveComments: [
          'Excellent course delivery and engaging lectures',
          'Very helpful office hours and quick response to queries',
          'Clear assignment instructions and fair grading'
        ],
        improvementAreas: [
          'More interactive online sessions',
          'Additional reading materials could be helpful'
        ]
      },
      peerReview: {
        score: 82,
        percentage: 82,
        weight: 20,
        weightedScore: 16.4,
        rating: 4.1,
        reviewers: 3,
        strengths: [
          'Collaborative approach with colleagues',
          'Knowledge sharing initiatives',
          'Professional development contributions'
        ],
        developmentAreas: [
          'Increase participation in departmental committees',
          'Mentor junior faculty members'
        ]
      },
      hodEvaluation: {
        score: 90,
        percentage: 90,
        weight: 20,
        weightedScore: 18,
        rating: 4.5,
        evaluationCriteria: [
          { name: 'Teaching Quality', score: 92, maxScore: 100 },
          { name: 'Research Output', score: 88, maxScore: 100 },
          { name: 'Administrative Duties', score: 90, maxScore: 100 },
          { name: 'Professional Development', score: 90, maxScore: 100 }
        ],
        hodComments: 'Outstanding performance across all evaluation criteria. Demonstrates excellent leadership qualities and commitment to departmental goals.'
      }
    },
    totalScore: 86.45,
    performanceLevel: 'Excellent',
    recommendations: {
      promotionEligible: true,
      incentives: 'Performance Bonus: ₹15,000',
      training: ['Advanced Pedagogical Methods', 'Leadership Development'],
      nextSteps: 'Eligible for senior faculty position consideration'
    }
  };

  useEffect(() => {
    // Simulate API call
    const fetchData = async () => {
      setLoading(true);
      // In real implementation, this would be an API call
      setTimeout(() => {
        setAppraisalData(mockAppraisalData);
        setLoading(false);
      }, 1000);
    };
    fetchData();
  }, [selectedPeriod]);

  const CircularProgress = ({ value, max = 100, label, color = '#2563eb', size = 120 }) => {
    const percentage = (value / max) * 100;
    const strokeWidth = 8;
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const strokeDasharray = circumference;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
      <div style={{ textAlign: 'center', margin: '20px 0' }}>
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <svg width={size} height={size}>
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="#e2e8f0"
              strokeWidth={strokeWidth}
              fill="none"
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={color}
              strokeWidth={strokeWidth}
              fill="none"
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              style={{ transition: 'stroke-dashoffset 0.5s ease' }}
            />
          </svg>
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: '24px',
            fontWeight: '700',
            color: '#0f172a'
          }}>
            {value}{max === 5 ? '' : '%'}
          </div>
        </div>
        <div style={{ marginTop: '12px', fontSize: '14px', color: '#374151', fontWeight: '500' }}>
          {label}
        </div>
      </div>
    );
  };

  const StarRating = ({ rating, size = 20 }) => {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            style={{
              fontSize: size,
              color: star <= rating ? '#fbbf24' : '#d1d5db'
            }}
          >
            ★
          </span>
        ))}
        <span style={{ marginLeft: '8px', fontSize: '14px', color: '#374151' }}>
          {rating}/5
        </span>
      </div>
    );
  };

  const SimpleLineChart = ({ data, width = 400, height = 200 }) => {
    if (!data || data.length === 0) return null;

    const maxScore = Math.max(...data.map(d => Math.max(d.score, d.departmentAvg)));
    const minScore = Math.min(...data.map(d => Math.min(d.score, d.departmentAvg)));
    const padding = 40;

    const xStep = (width - 2 * padding) / (data.length - 1);
    const yScale = (height - 2 * padding) / (maxScore - minScore);

    const getY = (value) => height - padding - ((value - minScore) * yScale);

    const teacherPath = data.map((point, index) =>
      `${index === 0 ? 'M' : 'L'} ${padding + index * xStep} ${getY(point.score)}`
    ).join(' ');

    const deptPath = data.map((point, index) =>
      `${index === 0 ? 'M' : 'L'} ${padding + index * xStep} ${getY(point.departmentAvg)}`
    ).join(' ');

    return (
      <div style={{ padding: '20px' }}>
        <svg width={width} height={height}>
          {/* Grid lines */}
          {[0, 25, 50, 75, 100].map(score => (
            <g key={score}>
              <line
                x1={padding}
                y1={getY(score)}
                x2={width - padding}
                y2={getY(score)}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
              <text
                x={padding - 10}
                y={getY(score) + 4}
                textAnchor="end"
                fontSize="12"
                fill="#64748b"
              >
                {score}
              </text>
            </g>
          ))}

          {/* Department average line */}
          <path
            d={deptPath}
            stroke="#94a3b8"
            strokeWidth="3"
            fill="none"
            strokeDasharray="5,5"
          />

          {/* Teacher score line */}
          <path
            d={teacherPath}
            stroke="#2563eb"
            strokeWidth="3"
            fill="none"
          />

          {/* Data points */}
          {data.map((point, index) => (
            <g key={index}>
              <circle
                cx={padding + index * xStep}
                cy={getY(point.score)}
                r="6"
                fill="#2563eb"
              />
              <circle
                cx={padding + index * xStep}
                cy={getY(point.departmentAvg)}
                r="4"
                fill="#94a3b8"
              />
            </g>
          ))}

          {/* Labels */}
          <text x={width / 2} y={height - 10} textAnchor="middle" fontSize="12" fill="#374151">
            Appraisal Period
          </text>

          {/* Legend */}
          <g transform={`translate(${width - 150}, 20)`}>
            <line x1="0" y1="0" x2="20" y2="0" stroke="#2563eb" strokeWidth="3"/>
            <text x="25" y="4" fontSize="12" fill="#374151">Your Score</text>
            <line x1="0" y1="20" x2="20" y2="20" stroke="#94a3b8" strokeWidth="3" strokeDasharray="5,5"/>
            <text x="25" y="24" fontSize="12" fill="#64748b">Dept Average</text>
          </g>
        </svg>
      </div>
    );
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '400px'
      }}>
        <div style={{ fontSize: '16px', color: '#64748b' }}>Loading appraisal dashboard...</div>
      </div>
    );
  }

  // Helper function to get performance level
  const getPerformanceLevel = (score) => {
    if (score >= 90) return 'Excellent';
    if (score >= 80) return 'Good';
    if (score >= 70) return 'Satisfactory';
    return 'Needs Improvement';
  };

  // Helper function to get color based on performance level
  const getPerformanceColor = (level) => {
    switch (level) {
      case 'Excellent': return '#22c55e';
      case 'Good': return '#3b82f6';
      case 'Satisfactory': return '#f59e0b';
      case 'Needs Improvement': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', padding: '20px' }}>
      {/* Header */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '24px',
        borderRadius: '12px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        marginBottom: '24px'
      }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#1e293b', marginBottom: '8px' }}>
            Faculty Appraisal Dashboard
          </h1>
          <p style={{ fontSize: '16px', color: '#64748b' }}>
            Comprehensive performance evaluation for {appraisalData.appraisalPeriod}
          </p>
        </div>
      </div>

      {/* Final Appraisal Score Card */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '32px',
        borderRadius: '12px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        marginBottom: '24px',
        textAlign: 'center'
      }}>
        <h2 style={{ fontSize: '24px', fontWeight: '600', color: '#1e293b', marginBottom: '16px' }}>
          Final Appraisal Score
        </h2>
        <div style={{
          fontSize: '64px',
          fontWeight: '700',
          color: getPerformanceColor(appraisalData.performanceLevel),
          marginBottom: '8px'
        }}>
          {appraisalData.totalScore.toFixed(1)}/100
        </div>
        <div style={{
          fontSize: '20px',
          fontWeight: '600',
          color: getPerformanceColor(appraisalData.performanceLevel),
          marginBottom: '16px'
        }}>
          {appraisalData.performanceLevel}
        </div>
        <div style={{ fontSize: '14px', color: '#64748b' }}>
          Weighted average based on all evaluation criteria
        </div>
      </div>

      {/* Appraisal Sections */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px', marginBottom: '24px' }}>

        {/* Self-Assessment Section */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
        }}>
          <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1e293b', marginBottom: '20px' }}>
            Self-Assessment
          </h3>

          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '20px' }}>
            <CircularProgress
              value={appraisalData.sections.selfAssessment.percentage}
              label="Score"
              color="#3b82f6"
              size={100}
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <StarRating rating={appraisalData.sections.selfAssessment.rating} />
              </div>
              <div style={{ fontSize: '14px', color: '#64748b' }}>
                Weight: {appraisalData.sections.selfAssessment.weight}%
              </div>
              <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>
                Weighted Score: {appraisalData.sections.selfAssessment.weightedScore.toFixed(1)}
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '14px', color: '#374151', marginBottom: '8px' }}>
              {appraisalData.sections.selfAssessment.comments}
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b', marginBottom: '12px' }}>
              Key Areas
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {appraisalData.sections.selfAssessment.areas.map((area, index) => (
                <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '14px', color: '#374151' }}>{area.name}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                      width: '60px',
                      height: '6px',
                      backgroundColor: '#e2e8f0',
                      borderRadius: '3px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: `${(area.score / area.maxScore) * 100}%`,
                        height: '100%',
                        backgroundColor: '#3b82f6',
                        borderRadius: '3px'
                      }}></div>
                    </div>
                    <span style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b', minWidth: '35px' }}>
                      {area.score}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Student Feedback Section */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
        }}>
          <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1e293b', marginBottom: '20px' }}>
            Student Feedback
          </h3>

          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '20px' }}>
            <CircularProgress
              value={appraisalData.sections.studentFeedback.percentage}
              label="Score"
              color="#22c55e"
              size={100}
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <StarRating rating={appraisalData.sections.studentFeedback.rating} />
              </div>
              <div style={{ fontSize: '14px', color: '#64748b' }}>
                Weight: {appraisalData.sections.studentFeedback.weight}% ({appraisalData.sections.studentFeedback.totalResponses} responses)
              </div>
              <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>
                Weighted Score: {appraisalData.sections.studentFeedback.weightedScore.toFixed(1)}
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <h4 style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b', marginBottom: '12px' }}>
              Positive Comments
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '120px', overflowY: 'auto' }}>
              {appraisalData.sections.studentFeedback.positiveComments.slice(0, 2).map((comment, index) => (
                <div key={index} style={{
                  padding: '8px',
                  backgroundColor: '#f0fdf4',
                  borderRadius: '6px',
                  border: '1px solid #bbf7d0',
                  fontSize: '13px',
                  color: '#166534'
                }}>
                  "{comment}"
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b', marginBottom: '12px' }}>
              Areas for Improvement
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {appraisalData.sections.studentFeedback.improvementAreas.slice(0, 2).map((area, index) => (
                <div key={index} style={{
                  padding: '8px',
                  backgroundColor: '#fef3c7',
                  borderRadius: '6px',
                  border: '1px solid #fde68a',
                  fontSize: '13px',
                  color: '#92400e'
                }}>
                  {area}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Peer Review Section */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
        }}>
          <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1e293b', marginBottom: '20px' }}>
            Peer Review
          </h3>

          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '20px' }}>
            <CircularProgress
              value={appraisalData.sections.peerReview.percentage}
              label="Score"
              color="#f59e0b"
              size={100}
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <StarRating rating={appraisalData.sections.peerReview.rating} />
              </div>
              <div style={{ fontSize: '14px', color: '#64748b' }}>
                Weight: {appraisalData.sections.peerReview.weight}% ({appraisalData.sections.peerReview.reviewers} reviewers)
              </div>
              <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>
                Weighted Score: {appraisalData.sections.peerReview.weightedScore.toFixed(1)}
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <h4 style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b', marginBottom: '12px' }}>
              Strengths
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {appraisalData.sections.peerReview.strengths.slice(0, 2).map((strength, index) => (
                <div key={index} style={{
                  padding: '8px',
                  backgroundColor: '#f0f9ff',
                  borderRadius: '6px',
                  border: '1px solid #bae6fd',
                  fontSize: '13px',
                  color: '#0369a1'
                }}>
                  • {strength}
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b', marginBottom: '12px' }}>
              Development Areas
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {appraisalData.sections.peerReview.developmentAreas.slice(0, 2).map((area, index) => (
                <div key={index} style={{
                  padding: '8px',
                  backgroundColor: '#fef2f2',
                  borderRadius: '6px',
                  border: '1px solid #fecaca',
                  fontSize: '13px',
                  color: '#dc2626'
                }}>
                  • {area}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* HOD Evaluation Section */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
        }}>
          <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1e293b', marginBottom: '20px' }}>
            HOD Evaluation
          </h3>

          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '20px' }}>
            <CircularProgress
              value={appraisalData.sections.hodEvaluation.percentage}
              label="Score"
              color="#8b5cf6"
              size={100}
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <StarRating rating={appraisalData.sections.hodEvaluation.rating} />
              </div>
              <div style={{ fontSize: '14px', color: '#64748b' }}>
                Weight: {appraisalData.sections.hodEvaluation.weight}%
              </div>
              <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>
                Weighted Score: {appraisalData.sections.hodEvaluation.weightedScore.toFixed(1)}
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <h4 style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b', marginBottom: '12px' }}>
              Evaluation Criteria
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {appraisalData.sections.hodEvaluation.evaluationCriteria.map((criteria, index) => (
                <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '14px', color: '#374151' }}>{criteria.name}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                      width: '60px',
                      height: '6px',
                      backgroundColor: '#e2e8f0',
                      borderRadius: '3px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: `${(criteria.score / criteria.maxScore) * 100}%`,
                        height: '100%',
                        backgroundColor: '#8b5cf6',
                        borderRadius: '3px'
                      }}></div>
                    </div>
                    <span style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b', minWidth: '35px' }}>
                      {criteria.score}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b', marginBottom: '8px' }}>
              HOD Comments
            </h4>
            <div style={{
              padding: '12px',
              backgroundColor: '#f8fafc',
              borderRadius: '6px',
              border: '1px solid #e2e8f0',
              fontSize: '13px',
              color: '#475569',
              fontStyle: 'italic'
            }}>
              "{appraisalData.sections.hodEvaluation.hodComments}"
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations Section */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '24px',
        borderRadius: '12px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        marginBottom: '24px'
      }}>
        <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1e293b', marginBottom: '20px' }}>
          Recommendations & Next Steps
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
          <div style={{
            padding: '16px',
            borderRadius: '8px',
            backgroundColor: appraisalData.recommendations.promotionEligible ? '#f0fdf4' : '#fef2f2',
            border: `1px solid ${appraisalData.recommendations.promotionEligible ? '#bbf7d0' : '#fecaca'}`
          }}>
            <div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              Promotion Eligibility
            </div>
            <div style={{
              fontSize: '14px',
              color: appraisalData.recommendations.promotionEligible ? '#166534' : '#dc2626'
            }}>
              {appraisalData.recommendations.promotionEligible ? 'Eligible for promotion' : 'Not eligible for promotion'}
            </div>
          </div>

          <div style={{
            padding: '16px',
            borderRadius: '8px',
            backgroundColor: '#f0f9ff',
            border: '1px solid #bae6fd'
          }}>
            <div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              Incentives
            </div>
            <div style={{ fontSize: '14px', color: '#0369a1' }}>
              {appraisalData.recommendations.incentives}
            </div>
          </div>

          <div style={{
            padding: '16px',
            borderRadius: '8px',
            backgroundColor: '#fef3c7',
            border: '1px solid #fde68a'
          }}>
            <div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              Training Recommendations
            </div>
            <div style={{ fontSize: '14px', color: '#92400e' }}>
              {appraisalData.recommendations.training.join(', ')}
            </div>
          </div>

          <div style={{
            padding: '16px',
            borderRadius: '8px',
            backgroundColor: '#f3e8ff',
            border: '1px solid #d8b4fe'
          }}>
            <div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              Next Steps
            </div>
            <div style={{ fontSize: '14px', color: '#7c3aed' }}>
              {appraisalData.recommendations.nextSteps}
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '24px',
        borderRadius: '12px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        textAlign: 'center'
      }}>
        <div style={{
          display: 'flex',
          gap: '16px',
          justifyContent: 'center',
          flexWrap: 'wrap'
        }}>
          <button style={{
            padding: '12px 24px',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: '#3b82f6',
            color: '#ffffff',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'background-color 0.2s'
          }}>
            📄 Download Full Report
          </button>
          <button style={{
            padding: '12px 24px',
            borderRadius: '8px',
            border: '2px solid #3b82f6',
            backgroundColor: 'transparent',
            color: '#3b82f6',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}>
            📊 View Detailed Analytics
          </button>
          <button style={{
            padding: '12px 24px',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: '#22c55e',
            color: '#ffffff',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'background-color 0.2s'
          }}>
            📝 Submit Self-Assessment
          </button>
        </div>
      </div>
    </div>
  );
};

export default Appraisal;