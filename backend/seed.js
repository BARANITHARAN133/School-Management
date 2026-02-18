require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');
const Student = require('./src/models/Student');
const Teacher = require('./src/models/Teacher');
const Class = require('./src/models/Class');
const Subject = require('./src/models/Subject');
const Fee = require('./src/models/Fee');
const Attendance = require('./src/models/Attendance');
const Grade = require('./src/models/Grade');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected for seeding...');
};

const seedData = async () => {
  try {
    // Clear existing data
    await Promise.all([
      User.deleteMany({}), Student.deleteMany({}), Teacher.deleteMany({}),
      Class.deleteMany({}), Subject.deleteMany({}), Fee.deleteMany({}),
      Attendance.deleteMany({}), Grade.deleteMany({})
    ]);
    console.log('✅ Cleared existing data');

    // Create Admin User
    const adminUser = await User.create({
      name: 'Admin User', email: 'admin@school.com',
      password: 'admin123', role: 'admin'
    });

    // Create Subjects
    const subjects = await Subject.insertMany([
      { name: 'Mathematics', code: 'MATH101', type: 'core', creditHours: 4 },
      { name: 'English Language', code: 'ENG101', type: 'core', creditHours: 4 },
      { name: 'Science', code: 'SCI101', type: 'core', creditHours: 4 },
      { name: 'Social Studies', code: 'SOC101', type: 'core', creditHours: 3 },
      { name: 'Hindi', code: 'HIN101', type: 'core', creditHours: 3 },
      { name: 'Computer Science', code: 'CS101', type: 'elective', creditHours: 3 },
      { name: 'Physical Education', code: 'PE101', type: 'activity', creditHours: 2 },
      { name: 'Art & Craft', code: 'ART101', type: 'activity', creditHours: 2 },
    ]);
    console.log('✅ Subjects created');

    // Create Teachers
    const teacherData = [
      { firstName: 'Rajesh', lastName: 'Kumar', email: 'rajesh@school.com', phone: '9876543210', gender: 'Male', qualification: 'M.Sc Mathematics', specialization: 'Mathematics', experience: 8, salary: 45000 },
      { firstName: 'Priya', lastName: 'Sharma', email: 'priya@school.com', phone: '9876543211', gender: 'Female', qualification: 'M.A English', specialization: 'English Language', experience: 6, salary: 42000 },
      { firstName: 'Amit', lastName: 'Patel', email: 'amit@school.com', phone: '9876543212', gender: 'Male', qualification: 'M.Sc Physics', specialization: 'Science', experience: 10, salary: 48000 },
      { firstName: 'Sunita', lastName: 'Verma', email: 'sunita@school.com', phone: '9876543213', gender: 'Female', qualification: 'M.A Social Studies', specialization: 'Social Studies', experience: 7, salary: 40000 },
      { firstName: 'Vikram', lastName: 'Singh', email: 'vikram@school.com', phone: '9876543214', gender: 'Male', qualification: 'M.Tech CS', specialization: 'Computer Science', experience: 5, salary: 50000 },
    ];

    const teachers = [];
    for (const td of teacherData) {
      const teacher = await Teacher.create(td);
      teachers.push(teacher);
    }
    console.log('✅ Teachers created');

    // Assign subjects to teachers
    await Subject.findOneAndUpdate({ code: 'MATH101' }, { teacher: teachers[0]._id });
    await Subject.findOneAndUpdate({ code: 'ENG101' }, { teacher: teachers[1]._id });
    await Subject.findOneAndUpdate({ code: 'SCI101' }, { teacher: teachers[2]._id });
    await Subject.findOneAndUpdate({ code: 'SOC101' }, { teacher: teachers[3]._id });
    await Subject.findOneAndUpdate({ code: 'CS101' }, { teacher: teachers[4]._id });

    // Create Classes
    const classes = await Class.insertMany([
      { name: 'Class 1', section: 'A', grade: '1', classTeacher: teachers[0]._id, room: 'Room 101', capacity: 35, subjects: [subjects[0]._id, subjects[1]._id, subjects[2]._id, subjects[3]._id, subjects[4]._id] },
      { name: 'Class 2', section: 'A', grade: '2', classTeacher: teachers[1]._id, room: 'Room 102', capacity: 35, subjects: [subjects[0]._id, subjects[1]._id, subjects[2]._id, subjects[3]._id, subjects[4]._id] },
      { name: 'Class 5', section: 'A', grade: '5', classTeacher: teachers[2]._id, room: 'Room 201', capacity: 40, subjects: subjects.map(s => s._id) },
      { name: 'Class 8', section: 'B', grade: '8', classTeacher: teachers[3]._id, room: 'Room 301', capacity: 40, subjects: subjects.map(s => s._id) },
      { name: 'Class 10', section: 'A', grade: '10', classTeacher: teachers[4]._id, room: 'Room 401', capacity: 40, subjects: subjects.map(s => s._id) },
    ]);
    console.log('✅ Classes created');

    // Create Students
    const studentNames = [
      ['Arjun', 'Sharma', 'Male'], ['Priya', 'Gupta', 'Female'], ['Rahul', 'Kumar', 'Male'],
      ['Sneha', 'Patel', 'Female'], ['Vikash', 'Singh', 'Male'], ['Pooja', 'Yadav', 'Female'],
      ['Amit', 'Tiwari', 'Male'], ['Ankita', 'Rao', 'Female'], ['Rohit', 'Joshi', 'Male'],
      ['Divya', 'Mishra', 'Female'], ['Sanjay', 'Nair', 'Male'], ['Kavya', 'Iyer', 'Female'],
      ['Aditya', 'Menon', 'Male'], ['Riya', 'Pillai', 'Female'], ['Kiran', 'Reddy', 'Male'],
      ['Meera', 'Ghosh', 'Female'], ['Suresh', 'Das', 'Male'], ['Nisha', 'Bose', 'Female'],
      ['Prakash', 'Sen', 'Male'], ['Tanvi', 'Roy', 'Female'],
    ];

    const students = [];
    for (let i = 0; i < studentNames.length; i++) {
      const [firstName, lastName, gender] = studentNames[i];
      const classIndex = i % classes.length;
      const student = await Student.create({
        firstName, lastName, gender,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@student.school.com`,
        phone: `98765${String(43200 + i).padStart(5, '0')}`,
        class: classes[classIndex]._id,
        rollNumber: String(i + 1).padStart(3, '0'),
        parentName: `Parent of ${firstName}`,
        parentPhone: `87654${String(32100 + i).padStart(5, '0')}`,
        dateOfBirth: new Date(2010 - classIndex, i % 12, (i % 28) + 1),
        bloodGroup: ['A+', 'B+', 'O+', 'AB+'][i % 4],
        address: { city: ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad'][i % 5], state: 'Maharashtra', country: 'India' }
      });
      students.push(student);
      await Class.findByIdAndUpdate(classes[classIndex]._id, { $addToSet: { students: student._id } });
    }
    console.log('✅ Students created');

    // Create Fees
    const feeTypes = ['tuition', 'transport', 'library', 'sports'];
    for (let i = 0; i < students.length; i++) {
      await Fee.create({
        student: students[i]._id,
        feeType: feeTypes[i % feeTypes.length],
        amount: [5000, 2000, 500, 1000][i % 4],
        paidAmount: i % 3 === 0 ? [5000, 2000, 500, 1000][i % 4] : (i % 3 === 1 ? 0 : [2500, 1000, 250, 500][i % 4]),
        dueDate: new Date(2024, 2, 31),
        academicYear: '2024-25',
        term: 'Term 1',
        description: `${feeTypes[i % feeTypes.length]} fee for ${students[i].firstName}`
      });
    }
    console.log('✅ Fees created');

    // Create Attendance for last 7 days
    const statuses = ['present', 'present', 'present', 'present', 'absent', 'late', 'present'];
    for (let day = 0; day < 7; day++) {
      const date = new Date();
      date.setDate(date.getDate() - day);
      date.setHours(9, 0, 0, 0);
      for (let i = 0; i < students.length; i++) {
        try {
          await Attendance.create({
            student: students[i]._id,
            class: students[i].class,
            date,
            status: statuses[(i + day) % statuses.length],
            markedBy: teachers[day % teachers.length]._id
          });
        } catch (e) { /* Skip duplicates */ }
      }
    }
    console.log('✅ Attendance created');

    // Create Grades
    const examTypes = ['unit_test', 'midterm', 'assignment'];
    for (let i = 0; i < students.length; i++) {
      for (let j = 0; j < 3; j++) {
        const totalMarks = 100;
        const obtainedMarks = 40 + Math.floor(Math.random() * 55);
        await Grade.create({
          student: students[i]._id,
          subject: subjects[j]._id,
          class: students[i].class,
          examType: examTypes[j],
          examName: `${examTypes[j].replace('_', ' ')} - Subject ${j + 1}`,
          totalMarks,
          obtainedMarks,
          examDate: new Date(2024, 1, 15 + j),
          term: 'Term 1',
          academicYear: '2024-25'
        });
      }
    }
    console.log('✅ Grades created');

    console.log('\n🎉 ===== SEEDING COMPLETE =====');
    console.log('👤 Admin Login: admin@school.com / admin123');
    console.log(`📊 Students: ${students.length}`);
    console.log(`👩‍🏫 Teachers: ${teachers.length}`);
    console.log(`📚 Classes: ${classes.length}`);
    console.log(`📖 Subjects: ${subjects.length}`);
    console.log('================================\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
};

connectDB().then(seedData);
