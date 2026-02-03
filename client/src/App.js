import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminLayout from './layouts/AdminLayout';
import TeacherLayout from './layouts/TeacherLayout';
import StudentLayout from './layouts/StudentLayout';
import AdminDashboard from './admin/AdminDashboard';
import ManagePendingUsers from './admin/ManagePendingUsers';
import TeacherAppraisals from './admin/TeacherAppraisals';
import ManageTeachers from './admin/ManageTeachers';
import ManageStudents from './admin/ManageStudents';
import ManageCourses from './admin/ManageCourses';
import Appraisals from './admin/Appraisals';
import ImportUsers from './admin/ImportUsers';
import TeacherDashboard from './teacher/TeacherDashboard';
import MyCourses from './teacher/MyCourses';
import CreateCourse from './teacher/CreateCourse';
import CourseDetails from './teacher/CourseDetails';
import Assignments from './teacher/Assignments';
import Innovations from './teacher/Innovations';
import Performance from './teacher/Performance';
import Appraisal from './teacher/Appraisal';
import StudentDashboard from './student/StudentDashboard';
import StudentCourses from './student/MyCourses';
import StudentCourseDetails from './student/CourseDetails';
import StudentAssignments from './student/Assignments';
import StudentProgress from './student/MyProgress';
import BrowseCourses from './student/BrowseCourses';
import './App.css';
import './styles/global.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('token');
      const user = localStorage.getItem('user');
      
      if (token && user) {
        try {
          const userData = JSON.parse(user);
          setIsAuthenticated(true);
          setUserRole(userData.role);
        } catch (error) {
          console.error('Error parsing user data:', error);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setIsAuthenticated(false);
          setUserRole(null);
        }
      } else {
        setIsAuthenticated(false);
        setUserRole(null);
      }
    };

    // Check auth on mount
    checkAuth();

    // Listen for storage changes (for logout from other tabs)
    const handleStorageChange = () => {
      checkAuth();
    };

    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const ProtectedRoute = ({ children, requiredRole }) => {
    if (!isAuthenticated) {
      return <Navigate to="/" replace />;
    }
    
    if (requiredRole && userRole !== requiredRole) {
      return <Navigate to="/" replace />;
    }
    
    return children;
  };

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route
            path="/"
            element={
              isAuthenticated ? (
                userRole === 'admin' ? (
                  <Navigate to="/admin/dashboard" replace />
                ) : userRole === 'teacher' ? (
                  <Navigate to="/teacher/dashboard" replace />
                ) : (
                  <Navigate to="/student/dashboard" replace />
                )
              ) : (
                <LoginPage />
              )
            }
          />

          <Route path="/register" element={<RegisterPage />} />
          
          <Route 
            path="/admin/*" 
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="pending-users" element={<ManagePendingUsers />} />
            <Route path="teacher-appraisals" element={<TeacherAppraisals />} />
            <Route path="teachers" element={<ManageTeachers />} />
            <Route path="students" element={<ManageStudents />} />
            <Route path="courses" element={<ManageCourses />} />
            <Route path="appraisals" element={<Appraisals />} />
            <Route path="import" element={<ImportUsers />} />
          </Route>

          <Route 
            path="/teacher/*" 
            element={
              <ProtectedRoute requiredRole="teacher">
                <TeacherLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<TeacherDashboard />} />
            <Route path="courses" element={<MyCourses />} />
            <Route path="create-course" element={<CreateCourse />} />
            <Route path="course/:courseId" element={<CourseDetails />} />
            <Route path="assignments" element={<Assignments />} />
            <Route path="innovations" element={<Innovations />} />
            <Route path="appraisal" element={<Appraisal />} />
          </Route>

          <Route 
            path="/student/*" 
            element={
              <ProtectedRoute requiredRole="student">
                <StudentLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="courses" element={<StudentCourses />} />
            <Route path="course/:courseId" element={<StudentCourseDetails />} />
            <Route path="assignments" element={<StudentAssignments />} />
            <Route path="progress" element={<StudentProgress />} />
            <Route path="browse-courses" element={<BrowseCourses />} />
          </Route>
        </Routes>
      </div>
    </Router>
  );
}

export default App;
