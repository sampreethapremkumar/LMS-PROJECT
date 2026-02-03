const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: './server/.env' });

const Admin = require('./models/Admin');
const Teacher = require('./models/Teacher');
const Student = require('./models/Student');

const seedData = async () => {
  try { 
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Admin.deleteMany({});
    await Teacher.deleteMany({});
    await Student.deleteMany({});
    console.log('Cleared existing data');

    // Create sample users
    const adminData = {
      _id: '6961d1631e42f9752063684c',
      email: 'gokulp2608@gmail.com',
      password: '$2a$10$GDBTFGp81uG6QXrFP4mT0OVGLmtVedc.ocXkVeD1q3l7P8IuiHkq2',
      role: 'admin',
      createdAt: new Date('2026-01-10T04:11:15.669+00:00'),
      updatedAt: new Date('2026-01-10T04:11:15.669+00:00'),
      __v: 0
    };

    const teacherData = {
      _id: '6961d1631e42f9752063684e',
      email: 'teacher1@gmail.com',
      password: '$2a$10$xwvwN.xfqnNkqc7CkMK..u8V1.f3kGKnQ4wf1gUKtIMZVHVtgUeJq',
      role: 'teacher',
      createdAt: new Date('2026-01-10T04:11:15.795+00:00'),
      updatedAt: new Date('2026-01-10T04:11:15.795+00:00'),
      __v: 0
    };

    const studentData = {
      _id: '6961d1631e42f97520636850',
      email: 'student1@gmail.com',
      password: '$2a$10$mTUOh/IAXhVtDj0.wsYkSelakTonOkTq/25Qchg63mln9trXXCZgG',
      role: 'student',
      createdAt: new Date('2026-01-10T04:11:15.879+00:00'),
      updatedAt: new Date('2026-01-10T04:11:15.879+00:00'),
      __v: 0
    };

    // Insert sample data with verification
    console.log('Creating admin user...');
    const admin = await Admin.create(adminData);
    console.log('Admin created:', admin.email, 'ID:', admin._id);

    console.log('Creating teacher user...');
    const teacher = await Teacher.create(teacherData);
    console.log('Teacher created:', teacher.email, 'ID:', teacher._id);

    console.log('Creating student user...');
    const student = await Student.create(studentData);
    console.log('Student created:', student.email, 'ID:', student._id);

    // Verify users were created
    const adminCount = await Admin.countDocuments();
    const teacherCount = await Teacher.countDocuments();
    const studentCount = await Student.countDocuments();

    console.log('Verification counts:');
    console.log('Admin count:', adminCount);
    console.log('Teacher count:', teacherCount);
    console.log('Student count:', studentCount);

    console.log('Sample users created:');
    console.log('Admin: gokulp2608@gmail.com / gokulp2608');
    console.log('Teacher: teacher1@gmail.com / teacher1');
    console.log('Student: student1@gmail.com / student1');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
