import React, { useState, useEffect, useCallback } from 'react';
import './student.css';

const BrowseCourses = () => {
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [filters, setFilters] = useState({
    department: '',
    program: '',
    semester: '',
    search: ''
  });
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchCourses = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/courses/student', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setCourses(data.data);
        setFilteredCourses(data.data);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUserProfile = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/auth/profile', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setUserProfile(data.data);
        // Auto-filter by user's department
        if (data.data.department) {
          setFilters(prev => ({ ...prev, department: data.data.department }));
        }
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  }, []);

  useEffect(() => {
    fetchUserProfile();
    fetchCourses();
  }, [fetchUserProfile, fetchCourses]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchCourses();
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [fetchCourses]);

  // Manual refresh function
  const handleRefresh = () => {
    fetchCourses();
    setLastUpdated(new Date());
  };

  // Filter courses based on criteria
  useEffect(() => {
    let filtered = courses;

    if (filters.department) {
      filtered = filtered.filter(course =>
        course.department.toLowerCase().includes(filters.department.toLowerCase())
      );
    }

    if (filters.search) {
      filtered = filtered.filter(course =>
        course.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        course.code.toLowerCase().includes(filters.search.toLowerCase()) ||
        course.description.toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    setFilteredCourses(filtered);
  }, [courses, filters]);

  const handleEnroll = async (courseId) => {
    try {
      setEnrolling(courseId);
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/student/enrollment/enroll/${courseId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        alert('Successfully enrolled in course!');
        fetchCourses(); // Refresh the list
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Failed to enroll in course');
      }
    } catch (error) {
      console.error('Error enrolling in course:', error);
      alert('Failed to enroll in course');
    } finally {
      setEnrolling(null);
    }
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
        <div style={{ fontSize: '16px', color: '#64748b' }}>Loading available courses...</div>
      </div>
    );
  }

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
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div>
            <h1 style={{
              fontSize: '28px',
              fontWeight: '700',
              color: '#1e293b',
              marginBottom: '4px'
            }}>
              Course Catalog
            </h1>
            <p style={{
              fontSize: '16px',
              color: '#64748b',
              margin: 0
            }}>
              Discover courses matching your academic profile
            </p>
            {lastUpdated && (
              <p style={{
                fontSize: '12px',
                color: '#94a3b8',
                margin: '4px 0 0 0'
              }}>
                Last updated: {lastUpdated.toLocaleTimeString()}
              </p>
            )}
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: '2px solid #3b82f6',
                backgroundColor: 'transparent',
                color: '#3b82f6',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
              onClick={() => window.location.href = '/student/courses'}
            >
              📚 My Courses
            </button>
            <button
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: '2px solid #10b981',
                backgroundColor: '#10b981',
                color: 'white',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
              onClick={handleRefresh}
            >
              🔄 Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Filters Section */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '20px',
        borderRadius: '12px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        marginBottom: '24px'
      }}>
        <h3 style={{
          fontSize: '18px',
          fontWeight: '600',
          color: '#1e293b',
          marginBottom: '16px'
        }}>
          Filter Courses
        </h3>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          alignItems: 'end'
        }}>
          {/* Department Filter */}
          <div>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '6px'
            }}>
              Department
            </label>
            <select
              value={filters.department}
              onChange={(e) => setFilters(prev => ({ ...prev, department: e.target.value }))}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid #d1d5db',
                fontSize: '14px',
                backgroundColor: '#ffffff',
                color: '#374151'
              }}
            >
              <option value="">All Departments</option>
              {userProfile?.department && (
                <option value={userProfile.department}>
                  {userProfile.department} (Your Department)
                </option>
              )}
              {/* Add more department options as needed */}
              <option value="Computer Science">Computer Science</option>
              <option value="Information Technology">Information Technology</option>
              <option value="Mechanical Engineering">Mechanical Engineering</option>
              <option value="Electrical Engineering">Electrical Engineering</option>
              <option value="Civil Engineering">Civil Engineering</option>
            </select>
          </div>

          {/* Search Filter */}
          <div>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '6px'
            }}>
              Search Courses
            </label>
            <input
              type="text"
              placeholder="Search by title, code, or description..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid #d1d5db',
                fontSize: '14px',
                backgroundColor: '#ffffff'
              }}
            />
          </div>

          {/* Clear Filters */}
          <div>
            <button
              onClick={() => setFilters({ department: userProfile?.department || '', program: '', semester: '', search: '' })}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid #d1d5db',
                backgroundColor: '#f9fafb',
                color: '#374151',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer'
              }}
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Filter Summary */}
        {(filters.department || filters.search) && (
          <div style={{
            marginTop: '16px',
            padding: '12px',
            backgroundColor: '#f0f9ff',
            borderRadius: '8px',
            border: '1px solid #bae6fd'
          }}>
            <div style={{ fontSize: '14px', color: '#0369a1' }}>
              <strong>Active Filters:</strong>
              {filters.department && ` Department: ${filters.department}`}
              {filters.search && ` Search: "${filters.search}"`}
              <span style={{ marginLeft: '8px', color: '#0284c7' }}>
                ({filteredCourses.length} courses found)
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Course Grid */}
      {filteredCourses.length === 0 ? (
        <div style={{
          backgroundColor: '#ffffff',
          padding: '60px 20px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.3 }}>🔍</div>
          <div style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b', marginBottom: '8px' }}>
            No courses found
          </div>
          <div style={{ fontSize: '14px', color: '#64748b' }}>
            Try adjusting your filters or check back later for new course offerings
          </div>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))',
          gap: '20px'
        }}>
          {filteredCourses.map((course) => (
            <div key={course._id} style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              overflow: 'hidden',
              transition: 'transform 0.2s, box-shadow 0.2s',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
            }}
            >
              {/* Course Header */}
              <div style={{ padding: '20px 20px 0 20px' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '12px'
                }}>
                  <h3 style={{
                    fontSize: '18px',
                    fontWeight: '600',
                    color: '#1e293b',
                    margin: 0,
                    lineHeight: '1.3'
                  }}>
                    {course.title}
                  </h3>
                  <div style={{
                    backgroundColor: '#f0f9ff',
                    color: '#0369a1',
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}>
                    {course.code}
                  </div>
                </div>

                <p style={{
                  fontSize: '14px',
                  color: '#64748b',
                  margin: '0 0 16px 0',
                  lineHeight: '1.4',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}>
                  {course.description}
                </p>
              </div>

              {/* Course Details */}
              <div style={{ padding: '0 20px 16px 20px' }}>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '16px',
                  marginBottom: '16px'
                }}>
                  <div>
                    <div style={{
                      fontSize: '12px',
                      color: '#64748b',
                      marginBottom: '4px',
                      textTransform: 'uppercase',
                      fontWeight: '600',
                      letterSpacing: '0.5px'
                    }}>
                      Department
                    </div>
                    <div style={{
                      fontSize: '14px',
                      fontWeight: '500',
                      color: '#1e293b'
                    }}>
                      {course.department}
                    </div>
                  </div>
                  <div>
                    <div style={{
                      fontSize: '12px',
                      color: '#64748b',
                      marginBottom: '4px',
                      textTransform: 'uppercase',
                      fontWeight: '600',
                      letterSpacing: '0.5px'
                    }}>
                      Faculty
                    </div>
                    <div style={{
                      fontSize: '14px',
                      fontWeight: '500',
                      color: '#1e293b'
                    }}>
                      {course.faculty?.name || course.createdBy?.name || 'Instructor'}
                    </div>
                  </div>
                </div>

                {/* Course Tags */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
                  {course.innovationTag && (
                    <span style={{
                      backgroundColor: '#faf5ff',
                      color: '#6b21a8',
                      padding: '4px 8px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '500',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      💡 Innovation
                    </span>
                  )}
                  {course.lmsComponents && course.lmsComponents.length > 0 && (
                    <span style={{
                      backgroundColor: '#eff6ff',
                      color: '#1e40af',
                      padding: '4px 8px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '500',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      📚 LMS Enabled
                    </span>
                  )}
                  <span style={{
                    backgroundColor: '#f0fdf4',
                    color: '#166534',
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: '500',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    📅 {course.regulation}
                  </span>
                </div>
              </div>

              {/* Enrollment Section */}
              <div style={{
                padding: '16px 20px 20px 20px',
                borderTop: '1px solid #e2e8f0',
                backgroundColor: '#f8fafc'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '12px'
                }}>
            <div style={{
              fontSize: '14px',
              color: '#64748b'
            }}>
              Enrollment Status
            </div>
            <div style={{
              backgroundColor: '#dcfce7',
              color: '#166534',
              padding: '2px 8px',
              borderRadius: '12px',
              fontSize: '12px',
              fontWeight: '600'
            }}>
              ✅ Published
            </div>
                </div>

                <button
                  onClick={() => handleEnroll(course._id)}
                  disabled={enrolling === course._id}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: enrolling === course._id ? '#9ca3af' : '#3b82f6',
                    color: '#ffffff',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: enrolling === course._id ? 'not-allowed' : 'pointer',
                    transition: 'background-color 0.2s'
                  }}
                >
                  {enrolling === course._id ? 'Enrolling...' : 'Enroll in Course'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer Stats */}
      {courses.length > 0 && (
        <div style={{
          backgroundColor: '#ffffff',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          marginTop: '24px',
          textAlign: 'center'
        }}>
          <div style={{
            fontSize: '14px',
            color: '#64748b'
          }}>
            Showing {filteredCourses.length} of {courses.length} available courses
          </div>
        </div>
      )}
    </div>
  );
};

export default BrowseCourses;
