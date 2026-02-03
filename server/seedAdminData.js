const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Course = require('./models/Course');
const Appraisal = require('./models/Appraisal');
const Credit = require('./models/Credit');

const seedAdminData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({ role: { $in: ['teacher', 'student'] } });
    await Course.deleteMany({});
    await Appraisal.deleteMany({});
    await Credit.deleteMany({});
    console.log('Cleared existing data');

    // Create sample teachers
    const teachers = [
      {
        name: 'Dr. John Smith',
        email: 'john.smith@university.edu',
        role: 'teacher',
        department: 'Computer Science',
        phone: '+1234567890',
        address: '123 Main St, City, State',
        credits: 45
      },
      {
        name: 'Prof. Sarah Johnson',
        email: 'sarah.johnson@university.edu',
        role: 'teacher',
        department: 'Engineering',
        phone: '+0987654321',
        address: '456 Oak Ave, City, State',
        credits: 38
      },
      {
        name: 'Dr. Michael Chen',
        email: 'michael.chen@university.edu',
        role: 'teacher',
        department: 'Business',
        phone: '+1122334455',
        address: '789 Pine Rd, City, State',
        credits: 52
      }
    ];

    const createdTeachers = await User.create(teachers);
    console.log(`Created ${createdTeachers.length} teachers`);

    // Create sample students
    const students = [
      {
        name: 'Alice Williams',
        email: 'alice.williams@university.edu',
        role: 'student',
        department: 'Computer Science',
        gpa: 3.8,
        phone: '+5544332211',
        address: '321 Elm St, City, State'
      },
      {
        name: 'Bob Davis',
        email: 'bob.davis@university.edu',
        role: 'student',
        department: 'Engineering',
        gpa: 3.2,
        phone: '+6677889900',
        address: '654 Maple Dr, City, State'
      },
      {
        name: 'Carol Martinez',
        email: 'carol.martinez@university.edu',
        role: 'student',
        department: 'Business',
        gpa: 3.6,
        phone: '+9988776655',
        address: '987 Cedar Ln, City, State'
      }
    ];

    const createdStudents = await User.create(students);
    console.log(`Created ${createdStudents.length} students`);

    // Create sample courses
    const courses = [
      {
        title: 'Introduction to Computer Science',
        code: 'CS101',
        description: 'Fundamental concepts of computer science and programming',
        credits: 3,
        department: 'Computer Science',
        faculty: createdTeachers[0]._id,
        status: 'published',
        maxStudents: 60,
        schedule: {
          days: ['Monday', 'Wednesday', 'Friday'],
          time: '10:00 AM - 11:00 AM',
          room: 'CS-101'
        }
      },
      {
        title: 'Advanced Database Systems',
        code: 'CS301',
        description: 'Advanced topics in database design and management',
        credits: 4,
        department: 'Computer Science',
        faculty: createdTeachers[0]._id,
        status: 'published',
        maxStudents: 40,
        schedule: {
          days: ['Tuesday', 'Thursday'],
          time: '2:00 PM - 4:00 PM',
          room: 'CS-205'
        }
      },
      {
        title: 'Mechanical Engineering Fundamentals',
        code: 'ME201',
        description: 'Introduction to mechanical engineering principles',
        credits: 3,
        department: 'Engineering',
        faculty: createdTeachers[1]._id,
        status: 'published',
        maxStudents: 50,
        schedule: {
          days: ['Monday', 'Wednesday', 'Friday'],
          time: '9:00 AM - 10:00 AM',
          room: 'ME-150'
        }
      }
    ];

    const createdCourses = await Course.create(courses);
    console.log(`Created ${createdCourses.length} courses`);

    // Create sample appraisals
    const appraisals = [
      {
        faculty: createdTeachers[0]._id,
        month: 'December',
        year: 2023,
        performanceScore: 85,
        criteria: {
          teaching: { score: 88, weight: 40 },
          research: { score: 82, weight: 30 },
          service: { score: 85, weight: 20 },
          innovation: { score: 90, weight: 10 }
        },
        feedback: {
          strengths: ['Excellent teaching methodology', 'Active research contributions'],
          improvements: ['Increase student engagement', 'More office hours'],
          comments: 'Good performance overall'
        },
        incentiveEligible: true,
        incentiveAmount: 1500,
        status: 'approved'
      },
      {
        faculty: createdTeachers[1]._id,
        month: 'December',
        year: 2023,
        performanceScore: 78,
        criteria: {
          teaching: { score: 75, weight: 40 },
          research: { score: 80, weight: 30 },
          service: { score: 78, weight: 20 },
          innovation: { score: 85, weight: 10 }
        },
        feedback: {
          strengths: ['Strong research background', 'Good student feedback'],
          improvements: ['Better time management', 'More innovative teaching'],
          comments: 'Meeting expectations'
        },
        incentiveEligible: false,
        incentiveAmount: 0,
        status: 'pending'
      }
    ];

    const createdAppraisals = await Appraisal.create(appraisals);
    console.log(`Created ${createdAppraisals.length} appraisals`);

    // Create sample credits
    const credits = [
      {
        faculty: createdTeachers[0]._id,
        type: 'innovation',
        title: 'AI-Based Learning Platform',
        description: 'Developed an innovative AI-powered learning management system',
        credits: 15,
        date: new Date('2023-12-01'),
        semester: 'Fall 2023',
        academicYear: '2023-2024',
        status: 'approved'
      },
      {
        faculty: createdTeachers[1]._id,
        type: 'research',
        title: 'Renewable Energy Systems',
        description: 'Published research paper on sustainable energy solutions',
        credits: 10,
        date: new Date('2023-11-15'),
        semester: 'Fall 2023',
        academicYear: '2023-2024',
        status: 'approved'
      },
      {
        faculty: createdTeachers[2]._id,
        type: 'innovation',
        title: 'Blockchain Supply Chain',
        description: 'Proposed blockchain-based supply chain management system',
        credits: 12,
        date: new Date('2023-12-10'),
        semester: 'Fall 2023',
        academicYear: '2023-2024',
        status: 'pending'
      }
    ];

    const createdCredits = await Credit.create(credits);
    console.log(`Created ${createdCredits.length} credits`);

    console.log('\n✅ Sample data created successfully!');
    console.log('\n📊 Summary:');
    console.log(`- Teachers: ${createdTeachers.length}`);
    console.log(`- Students: ${createdStudents.length}`);
    console.log(`- Courses: ${createdCourses.length}`);
    console.log(`- Appraisals: ${createdAppraisals.length}`);
    console.log(`- Credits: ${createdCredits.length}`);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedAdminData();
