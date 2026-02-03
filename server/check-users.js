const mongoose = require('mongoose');
require('dotenv').config();

const Admin = require('./models/Admin');
const Teacher = require('./models/Teacher');
const Student = require('./models/Student');

const checkUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check all collections
    const admins = await Admin.find({});
    const teachers = await Teacher.find({});
    const students = await Student.find({});

    console.log('\n=== DATABASE CONTENTS ===');
    console.log('Admins:', admins.length);
    admins.forEach(admin => {
      console.log(`  - ${admin.email} (role: ${admin.role})`);
    });

    console.log('\nTeachers:', teachers.length);
    teachers.forEach(teacher => {
      console.log(`  - ${teacher.email} (role: ${teacher.role})`);
    });

    console.log('\nStudents:', students.length);
    students.forEach(student => {
      console.log(`  - ${student.email} (role: ${student.role})`);
    });

    // Test specific admin email
    const admin = await Admin.findOne({ email: 'gokulp2608@gmail.com' });
    console.log('\n=== SEARCH TEST ===');
    console.log('Searching for gokulp2608@gmail.com in Admin collection:');
    console.log('Found:', admin ? admin.email : 'NOT FOUND');

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

checkUsers();
