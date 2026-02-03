const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Course = require('./models/Course');
const Assignment = require('./models/Assignment');
const Innovation = require('./models/Innovation');
const Performance = require('./models/Performance');

const seedTeacherData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find existing teacher
    const teacher = await User.findOne({ email: 'teacher1@university.edu' });
    if (!teacher) {
      console.log('Teacher not found. Please run seedAdminData.js first.');
      process.exit(1);
    }

    console.log('Found teacher:', teacher.email);

    // Create sample courses for this teacher
    const courses = [
      {
        title: 'Introduction to Web Development',
        description: 'Learn the fundamentals of HTML, CSS, and JavaScript',
        department: 'Computer Science',
        regulation: 'ABET',
        createdBy: teacher._id,
        status: 'draft'
      },
      {
        title: 'Advanced Database Systems',
        description: 'Deep dive into relational databases and SQL',
        department: 'Computer Science',
        regulation: 'ABET',
        createdBy: teacher._id,
        status: 'pending'
      }
    ];

    const createdCourses = await Course.create(courses);
    console.log(`Created ${createdCourses.length} courses for teacher`);

    // Create sample assignments
    const assignments = [
      {
        title: 'HTML Basics Quiz',
        description: 'Test your knowledge of HTML fundamentals',
        course: createdCourses[0]._id,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        totalPoints: 100,
        status: 'published'
      },
      {
        title: 'JavaScript Project',
        description: 'Build a small web application using JavaScript',
        course: createdCourses[0]._id,
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        totalPoints: 150,
        status: 'draft'
      }
    ];

    const createdAssignments = await Assignment.create(assignments);
    console.log(`Created ${createdAssignments.length} assignments for teacher`);

    // Create sample innovations
    const innovations = [
      {
        title: 'Interactive Learning Dashboard',
        description: 'A comprehensive dashboard for tracking student progress and engagement',
        category: 'lms',
        priority: 'high',
        expectedImpact: 'Improve student engagement by 40%',
        implementationPlan: 'Develop React-based dashboard with real-time analytics',
        submittedBy: teacher._id,
        status: 'pending'
      },
      {
        title: 'Gamified Quiz System',
        description: 'Turn assessments into engaging games to increase participation',
        category: 'pedagogy',
        priority: 'medium',
        expectedImpact: 'Increase quiz completion rates',
        implementationPlan: 'Implement point system and leaderboards',
        submittedBy: teacher._id,
        status: 'approved'
      }
    ];

    const createdInnovations = await Innovation.create(innovations);
    console.log(`Created ${createdInnovations.length} innovations for teacher`);

    // Create performance data
    const performance = new Performance({
      teacher: teacher._id,
      semester: 'Fall 2023',
      academicYear: '2023-2024',
      lmsUsage: {
        loginCount: 45,
        contentUploads: 12,
        studentInteractions: 156,
        assignmentCreations: 8,
        quizCreations: 5,
        overallScore: 75
      },
      studentFeedback: {
        averageRating: 4.2,
        totalReviews: 23,
        feedbackScore: 80
      },
      courseEngagement: {
        activeCourses: 2,
        totalStudents: 45,
        averageCompletion: 78.5,
        engagementScore: 72
      },
      innovationScore: 25,
      totalPerformanceScore: 78
    });

    await performance.save();
    console.log('Created performance data for teacher');

    console.log('\n✅ Teacher data seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`- Teacher: ${teacher.email}`);
    console.log(`- Courses: ${createdCourses.length}`);
    console.log(`- Assignments: ${createdAssignments.length}`);
    console.log(`- Innovations: ${createdInnovations.length}`);
    console.log(`- Performance Score: ${performance.totalPerformanceScore}`);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding teacher data:', error);
    process.exit(1);
  }
};

seedTeacherData();
