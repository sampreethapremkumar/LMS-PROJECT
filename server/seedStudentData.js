const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Course = require('./models/Course');

const seedStudentData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Create sample student
    const student = new User({
      name: 'Student One',
      email: 'student1@university.edu',
      password: 'student1', // Will be hashed by pre-save hook
      role: 'student',
      department: 'Computer Science',
      status: 'active'
    });

    await student.save();
    console.log('✅ Student created:', student.email);

    // Find existing courses to enroll in
    const courses = await Course.find({ status: 'published' });
    console.log(`Found ${courses.length} published courses`);

    if (courses.length > 0) {
      // Enroll student in first course
      const Enrollment = require('./models/Enrollment');
      const Progress = require('./models/Progress');

      for (let i = 0; i < Math.min(2, courses.length); i++) {
        const enrollment = new Enrollment({
          studentId: student._id,
          courseId: courses[i]._id,
          status: 'enrolled',
          progressPercentage: Math.floor(Math.random() * 80) // Random progress
        });

        await enrollment.save();

        const progress = new Progress({
          studentId: student._id,
          courseId: courses[i]._id,
          overallProgress: enrollment.progressPercentage,
          learningStreak: Math.floor(Math.random() * 7) + 1,
          completedLessons: [
            { lessonId: 'lesson1', completedAt: new Date() },
            { lessonId: 'lesson2', completedAt: new Date() }
          ],
          completedAssignments: [
            { 
              assignmentId: courses[i]._id, 
              submittedAt: new Date(),
              score: Math.floor(Math.random() * 30) + 70
            }
          ]
        });

        await progress.save();
        console.log(`✅ Enrolled student in: ${courses[i].title}`);
      }
    }

    console.log('\n🎓 Student data seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`- Student: ${student.email}`);
    console.log(`- Enrolled in: ${Math.min(2, courses.length)} courses`);
    console.log('\n🔑 Login Credentials:');
    console.log(`- Email: student1@university.edu`);
    console.log(`- Password: student1`);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding student data:', error);
    process.exit(1);
  }
};

seedStudentData();
