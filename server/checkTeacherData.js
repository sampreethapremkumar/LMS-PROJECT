const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');

async function checkTeacherData() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if teacher1@university.edu exists
    const teacher = await User.findOne({ email: 'teacher1@university.edu' });
    if (teacher) {
      console.log('✅ Teacher found:', teacher.email, 'Role:', teacher.role);
    } else {
      console.log('❌ Teacher not found in database');
    }

    // Check all users
    const allUsers = await User.find({});
    console.log('\n📊 All users in database:');
    allUsers.forEach(user => {
      console.log(`- ${user.email} (${user.role})`);
    });

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkTeacherData();
