import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import User from '../model/User.js';
import Company from '../model/Company.js';
import Job from '../model/Job.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const demoPassword = 'Demo@12345';

async function upsertUser(email, details) {
  let user = await User.findOne({ email });
  if (!user) user = await User.create({ email, ...details, password: demoPassword });
  else {
    Object.assign(user, details);
    user.password = demoPassword;
    await user.save();
  }
  return user;
}

try {
  await mongoose.connect(process.env.MONGODB_URI);
  const admin = await upsertUser('admin@jobportal.demo', { name: 'Portal Admin', role: 'admin' });
  const recruiter = await upsertUser('recruiter@jobportal.demo', { name: 'Aarav Mehta', role: 'recruiter', location: 'Gurugram, India' });
  const candidate = await upsertUser('candidate@jobportal.demo', { name: 'Ishita Sharma', role: 'candidate', location: 'Delhi, India', education: 'BCA - Computer Applications', skills: ['JavaScript', 'React', 'Node.js', 'MongoDB'] });
  const company = await Company.findOneAndUpdate(
    { owner: recruiter._id },
    { name: 'Northstar Technologies', description: 'A product team building thoughtful digital experiences.', website: 'https://example.com', location: 'Gurugram, India' },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  const samples = [
    { title: 'Frontend Developer Intern', type: 'Internship', workplace: 'Hybrid', location: 'Gurugram, India', experienceLevel: 'Fresher', salaryMin: 12000, salaryMax: 18000, skills: ['React', 'JavaScript', 'CSS'], description: 'Work with our product team to build accessible, responsive user interfaces. You will collaborate with designers and backend developers, ship small features and learn through code reviews.', eligibility: 'Students pursuing BCA, B.Tech or a related degree. A portfolio or GitHub profile is a plus.' },
    { title: 'Junior Backend Developer', type: 'Full-time', workplace: 'On-site', location: 'Gurugram, India', experienceLevel: 'Entry-level', salaryMin: 350000, salaryMax: 500000, skills: ['Node.js', 'Express', 'MongoDB'], description: 'Help design and maintain REST APIs, integrate MongoDB data models and write reliable server-side code. Good fundamentals and curiosity matter more than years of experience.', eligibility: '0-1 years of experience. Strong JavaScript fundamentals and familiarity with REST APIs.' },
    { title: 'Data Analyst Intern', type: 'Internship', workplace: 'Remote', location: 'India', experienceLevel: 'Fresher', salaryMin: 10000, salaryMax: 15000, skills: ['Python', 'SQL', 'Excel'], description: 'Support data cleaning, exploratory analysis and weekly reporting. Build clear dashboards and communicate findings to the operations team.', eligibility: 'Undergraduate student with basic Python, SQL and spreadsheet knowledge.' }
  ];
  for (const item of samples) {
    await Job.findOneAndUpdate({ recruiter: recruiter._id, title: item.title }, { ...item, recruiter: recruiter._id, company: company._id, status: 'Open' }, { upsert: true, new: true, setDefaultsOnInsert: true });
  }
  console.log('Demo data ready.');
  console.log('Admin:', admin.email, '| Recruiter:', recruiter.email, '| Candidate:', candidate.email);
  console.log('Password for all demo accounts:', demoPassword);
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
