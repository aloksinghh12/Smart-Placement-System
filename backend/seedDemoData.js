const path = require('path')
const dotenv = require('dotenv')
const bcrypt = require('bcrypt')

dotenv.config({ path: path.join(__dirname, '.env') })

const connectDB = require('./config/db')
const User = require('./models/User')
const Student = require('./models/Student')
const Company = require('./models/Company')
const Job = require('./models/Job')
const PlacementDrive = require('./models/PlacementDrive')
const Application = require('./models/Application')

const saltRounds = 12

const studentSeeds = [
  { name: 'Aarav Mehta', email: 'aarav.mehta@example.com', college: 'ABC College', branch: 'CSE', skills: ['React', 'Node', 'MongoDB'], cgpa: '8.8', backlogs: 0 },
  { name: 'Ananya Rao', email: 'ananya.rao@example.com', college: 'ABC College', branch: 'IT', skills: ['JavaScript', 'Tailwind', 'Express'], cgpa: '9.1', backlogs: 0 },
  { name: 'Rahul Sharma', email: 'rahul.sharma@example.com', college: 'DEF Institute', branch: 'CSE', skills: ['Python', 'Django', 'SQL'], cgpa: '8.2', backlogs: 0 },
  { name: 'Priya Nair', email: 'priya.nair@example.com', college: 'DEF Institute', branch: 'ECE', skills: ['React', 'TypeScript', 'AWS'], cgpa: '8.5', backlogs: 0 },
  { name: 'Karan Singh', email: 'karan.singh@example.com', college: 'XYZ University', branch: 'CSE', skills: ['Node', 'Express', 'MongoDB'], cgpa: '7.9', backlogs: 1 },
  { name: 'Sneha Iyer', email: 'sneha.iyer@example.com', college: 'XYZ University', branch: 'IT', skills: ['UI/UX', 'Figma', 'React'], cgpa: '8.7', backlogs: 0 },
  { name: 'Vikram Patel', email: 'vikram.patel@example.com', college: 'ABC College', branch: 'CSE', skills: ['Java', 'Spring', 'MySQL'], cgpa: '8.1', backlogs: 0 },
  { name: 'Neha Kapoor', email: 'neha.kapoor@example.com', college: 'DEF Institute', branch: 'AI', skills: ['Python', 'Machine Learning', 'Pandas'], cgpa: '9.0', backlogs: 0 },
  { name: 'Arjun Das', email: 'arjun.das@example.com', college: 'XYZ University', branch: 'CSE', skills: ['C++', 'DSA', 'Algorithms'], cgpa: '8.0', backlogs: 0 },
  { name: 'Meera Joshi', email: 'meera.joshi@example.com', college: 'ABC College', branch: 'IT', skills: ['React', 'Redux', 'API Integration'], cgpa: '8.6', backlogs: 0 }
]

const companySeeds = [
  { name: 'TCS', industry: 'IT Services', location: 'Pune', website: 'https://www.tcs.com', description: 'Large-scale technology services and consulting.' },
  { name: 'Infosys', industry: 'IT Services', location: 'Bengaluru', website: 'https://www.infosys.com', description: 'Global digital services and consulting.' },
  { name: 'Wipro', industry: 'Technology', location: 'Hyderabad', website: 'https://www.wipro.com', description: 'Software and consulting solutions.' },
  { name: 'Accenture', industry: 'Consulting', location: 'Gurugram', website: 'https://www.accenture.com', description: 'Technology and strategy consulting.' },
  { name: 'Amazon', industry: 'E-commerce', location: 'Bengaluru', website: 'https://www.amazon.jobs', description: 'Product and engineering roles across platforms.' }
]

const jobTemplates = [
  { title: 'Frontend Developer', skills: ['React', 'JavaScript', 'CSS'], location: 'Bengaluru', employmentType: 'Full-time', salary: '12 LPA' },
  { title: 'Backend Engineer', skills: ['Node', 'Express', 'MongoDB'], location: 'Hyderabad', employmentType: 'Full-time', salary: '13 LPA' },
  { title: 'Software Engineer Intern', skills: ['JavaScript', 'React'], location: 'Remote', employmentType: 'Internship', salary: '40k/month' },
  { title: 'Data Analyst', skills: ['SQL', 'Python', 'Pandas'], location: 'Pune', employmentType: 'Full-time', salary: '10 LPA' },
  { title: 'Cloud Engineer', skills: ['AWS', 'Docker', 'Linux'], location: 'Gurugram', employmentType: 'Full-time', salary: '14 LPA' },
  { title: 'UI Developer', skills: ['React', 'Tailwind', 'Figma'], location: 'Bengaluru', employmentType: 'Full-time', salary: '11 LPA' },
  { title: 'DevOps Engineer', skills: ['Docker', 'Kubernetes', 'AWS'], location: 'Hyderabad', employmentType: 'Full-time', salary: '15 LPA' },
  { title: 'Java Developer', skills: ['Java', 'Spring', 'MySQL'], location: 'Chennai', employmentType: 'Full-time', salary: '12 LPA' },
  { title: 'Machine Learning Intern', skills: ['Python', 'Machine Learning', 'Pandas'], location: 'Remote', employmentType: 'Internship', salary: '45k/month' },
  { title: 'Full Stack Developer', skills: ['React', 'Node', 'MongoDB'], location: 'Mumbai', employmentType: 'Full-time', salary: '13.5 LPA' },
  { title: 'QA Engineer', skills: ['Testing', 'Automation', 'JavaScript'], location: 'Pune', employmentType: 'Full-time', salary: '9 LPA' },
  { title: 'Business Analyst', skills: ['Communication', 'SQL', 'Excel'], location: 'Bengaluru', employmentType: 'Full-time', salary: '10 LPA' },
  { title: 'Security Analyst', skills: ['Linux', 'Networking', 'Python'], location: 'Noida', employmentType: 'Full-time', salary: '11 LPA' },
  { title: 'Mobile App Developer', skills: ['React Native', 'JavaScript', 'API Integration'], location: 'Remote', employmentType: 'Full-time', salary: '12 LPA' },
  { title: 'Product Support Engineer', skills: ['Communication', 'SQL', 'Troubleshooting'], location: 'Chennai', employmentType: 'Full-time', salary: '8 LPA' }
]

const driveSeeds = [
  { companyName: 'TCS', driveDate: new Date(Date.now() + 7 * 86400000), eligibilityCriteria: 'Above 7 CGPA', description: 'Campus hiring drive for graduate roles', location: 'Main Auditorium', registrationLink: 'https://example.com/tcs', status: 'Open' },
  { companyName: 'Infosys', driveDate: new Date(Date.now() + 14 * 86400000), eligibilityCriteria: 'No active backlogs', description: 'Graduate trainee hiring drive', location: 'Seminar Hall', registrationLink: 'https://example.com/infosys', status: 'Upcoming' },
  { companyName: 'Wipro', driveDate: new Date(Date.now() + 21 * 86400000), eligibilityCriteria: '7.5 CGPA and above', description: 'Placement drive for software roles', location: 'Online', registrationLink: 'https://example.com/wipro', status: 'Upcoming' },
  { companyName: 'Accenture', driveDate: new Date(Date.now() + 28 * 86400000), eligibilityCriteria: 'B.Tech only', description: 'Consulting and technology hiring', location: 'Auditorium', registrationLink: 'https://example.com/accenture', status: 'Upcoming' },
  { companyName: 'Amazon', driveDate: new Date(Date.now() + 35 * 86400000), eligibilityCriteria: 'Excellent problem solving skills', description: 'Engineering talent assessment drive', location: 'Hybrid', registrationLink: 'https://example.com/amazon', status: 'Upcoming' }
]

const pickJobsForStudent = (studentIndex) => [studentIndex % 15, (studentIndex + 3) % 15]

const seedDemoData = async () => {
  try {
    await connectDB(process.env.MONGO_URI)

    await Promise.all([
      Application.deleteMany({}),
      Job.deleteMany({}),
      PlacementDrive.deleteMany({}),
      Company.deleteMany({}),
      Student.deleteMany({}),
      User.deleteMany({ role: 'student' })
    ])

    const passwordHash = await bcrypt.hash('StrongPass1!', saltRounds)

    const students = []
    for (const seed of studentSeeds) {
      const user = await User.create({
        name: seed.name,
        email: seed.email,
        password: passwordHash,
        role: 'student',
        college: seed.college,
        branch: seed.branch,
        skills: seed.skills,
        cgpa: seed.cgpa,
        backlogs: seed.backlogs
      })

      const student = await Student.create({
        userId: user._id,
        phone: '',
        skills: seed.skills,
        education: [],
        backlogs: seed.backlogs
      })

      students.push({ user, student })
    }

    const companies = await Company.insertMany(companySeeds)

    const jobs = []
    for (let index = 0; index < jobTemplates.length; index += 1) {
      const company = companies[index % companies.length]
      jobs.push(
        {
          ...jobTemplates[index],
          description: `${jobTemplates[index].title} opportunity at ${company.name}`,
          requiredSkills: jobTemplates[index].skills,
          skillsRequired: jobTemplates[index].skills,
          company: company._id,
          createdBy: null,
          createdByAdmin: null,
          deadline: new Date(Date.now() + (index + 10) * 86400000)
        }
      )
    }

    const createdJobs = await Job.insertMany(jobs)
    const drives = await PlacementDrive.insertMany(driveSeeds.map((drive) => ({ ...drive, createdByAdmin: null })))

    const applicationDocs = []
    for (let index = 0; index < students.length; index += 1) {
      const student = students[index].student
      const jobIndexes = pickJobsForStudent(index)
      for (const jobIndex of jobIndexes) {
        const job = createdJobs[jobIndex]
        applicationDocs.push({
          student: student._id,
          studentId: student._id,
          job: job._id,
          jobId: job._id,
          status: index % 4 === 0 ? 'Shortlisted' : 'Pending',
          matchScore: 60 + ((index + jobIndex) % 35),
          coverLetter: 'I am eager to contribute to your team.',
          resumeSnapshot: '',
          resume: '',
          appliedDate: new Date(Date.now() - (index + jobIndex) * 86400000)
        })
      }
    }

    await Application.insertMany(applicationDocs)

    console.log('Demo data seeded successfully')
    console.log(`Students: ${students.length}`)
    console.log(`Companies: ${companies.length}`)
    console.log(`Jobs: ${createdJobs.length}`)
    console.log(`Drives: ${drives.length}`)
    console.log(`Applications: ${applicationDocs.length}`)
    process.exit(0)
  } catch (error) {
    console.error('Unable to seed demo data:', error.message)
    process.exit(1)
  }
}

seedDemoData()
