import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { JobListing, Application, SeekerProfile } from './types';

// Load environment variables if available
import dotenv from 'dotenv';
dotenv.config();

const DB_HOST = process.env.DB_HOST || '127.0.0.1';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'elevate_workforce';
const DB_PORT = parseInt(process.env.DB_PORT || '3306', 10);

let connectionPool: mysql.Pool | null = null;
let useFallbackDb = false;

// Gracefully attempt MySQL connection pool setup
async function initDatabase() {
  try {
    console.log(`[Database] Attempting to connect to XAMPP MySQL Database Server at ${DB_HOST}:${DB_PORT}...`);
    
    // Step 1: Create a temporary pool with no DB selected to ensure the DB itself exists
    const tempPool = mysql.createPool({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD,
      port: DB_PORT,
      waitForConnections: true,
      connectionLimit: 2,
      queueLimit: 0
    });

    // Run database creation query
    await tempPool.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await tempPool.end();
    console.log(`[Database] Database "${DB_NAME}" verified/created successfully.`);

    // Step 2: Establish connection pool to the verified database
    connectionPool = mysql.createPool({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
      port: DB_PORT,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    const conn = await connectionPool.getConnection();
    console.log(`[Database] Successfully established live MySQL connection with database "${DB_NAME}".`);

    // Step 3: Run automatic table creator (Self-Healing Schema Blueprint)
    console.log('[Database] Checking / applying table structure schema...');
    
    // Create users table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`users\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`full_name\` VARCHAR(255) NOT NULL,
        \`email\` VARCHAR(255) NOT NULL UNIQUE,
        \`password\` VARCHAR(255) NOT NULL,
        \`role\` ENUM('admin', 'user') NOT NULL DEFAULT 'user',
        \`phone\` VARCHAR(50) DEFAULT NULL,
        \`profile_image\` VARCHAR(511) DEFAULT NULL,
        \`resume\` VARCHAR(511) DEFAULT NULL,
        \`education\` VARCHAR(255) DEFAULT NULL,
        \`experience\` VARCHAR(255) DEFAULT NULL,
        \`skills\` TEXT DEFAULT NULL,
        \`bio\` TEXT DEFAULT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Create companies table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`companies\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`company_name\` VARCHAR(255) NOT NULL,
        \`email\` VARCHAR(255) NOT NULL UNIQUE,
        \`password\` VARCHAR(255) NOT NULL,
        \`website\` VARCHAR(255) DEFAULT NULL,
        \`location\` VARCHAR(255) DEFAULT NULL,
        \`description\` TEXT DEFAULT NULL,
        \`logo\` VARCHAR(511) DEFAULT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Create jobs table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`jobs\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`company_id\` INT NOT NULL,
        \`title\` VARCHAR(255) NOT NULL,
        \`category\` VARCHAR(100) NOT NULL,
        \`salary\` VARCHAR(100) NOT NULL,
        \`location\` VARCHAR(255) NOT NULL,
        \`job_type\` VARCHAR(50) NOT NULL DEFAULT 'Full-time',
        \`experience_level\` VARCHAR(50) NOT NULL DEFAULT 'Mid Level',
        \`description\` TEXT NOT NULL,
        \`requirements\` TEXT DEFAULT NULL,
        \`deadline\` DATE DEFAULT NULL,
        \`status\` ENUM('Active', 'Paused', 'Closed') NOT NULL DEFAULT 'Active',
        \`candidates_count\` INT DEFAULT 0,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Create applications table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`applications\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`user_id\` INT NOT NULL,
        \`job_id\` INT NOT NULL,
        \`resume\` VARCHAR(511) DEFAULT NULL,
        \`seeker_education\` VARCHAR(255) DEFAULT NULL,
        \`seeker_experience\` VARCHAR(255) DEFAULT NULL,
        \`match_percentage\` DECIMAL(5,2) DEFAULT '85.00',
        \`status\` VARCHAR(50) NOT NULL DEFAULT 'Applied',
        \`applied_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Ensure status column supports all required statuses
    await conn.query(`ALTER TABLE \`applications\` MODIFY \`status\` VARCHAR(50) NOT NULL DEFAULT 'Applied'`);

    // Create saved_jobs table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`saved_jobs\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`user_id\` INT NOT NULL,
        \`job_id\` INT NOT NULL,
        UNIQUE KEY \`user_job_unique\` (\`user_id\`, \`job_id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    console.log('[Database Schema Verified] All system tables created/active.');

    // Step 4: Seed Initial Core Datasets if Tables are completely empty! (A brilliant touch!)
    const [existingUsers]: any = await conn.query('SELECT count(*) as count FROM users');
    if (existingUsers[0].count === 0) {
      console.log('[Database Seeder] Table users is empty. Injecting baseline demo jobseeker account...');
      await conn.query(`
        INSERT INTO users (full_name, email, password, role, phone, profile_image, resume, education, experience, skills, bio)
        VALUES (
          'Alexander', 
          'seeker@elevate.np', 
          'password123', 
          'user', 
          '9841223344', 
          'https://api.dicebear.com/7.x/initials/svg?seed=Alexander', 
          'cv-alexander.pdf', 
          'Kathmandu University (KU)', 
          'Mid Level', 
          'React, TypeScript, Node.js, Tailwind CSS', 
          'Experienced full-stack development professional ready to join agile workspaces in Nepal.'
        )
      `);
    }

    const [existingCompanies]: any = await conn.query('SELECT count(*) as count FROM companies');
    if (existingCompanies[0].count === 0) {
      console.log('[Database Seeder] Table companies is empty. Injecting baseline demo employer account...');
      await conn.query(`
        INSERT INTO companies (company_name, email, password, website, location, description, logo)
        VALUES (
          'Code Art Web Tech', 
          'employer@elevate.np', 
          'password123', 
          'https://codeart.com.np', 
          'Kamaladi, Kathmandu', 
          'Premier web app craft shop and staffing agency partner.', 
          'https://lh3.googleusercontent.com/aida-public/AB6AXuBnNiLwkoDRcrsrVHSrLHUd9RvNfs07odAtkiEroW5O7tVfrDhOwv8nByki9GZFjiMFnfI3LbwQOaasq6NzXKXL9OkXPMS6-sE_NNaeh-8JmpP0c-4TRhWJ6qoVwqhmM2fl1jpuAryycKLeKJ2fnYifFmvqa2AneT1UN01YzO3-wPPotv5igdGaBo5Mt_YmIwLEw0jPviR5uHXuLl9wOztIgDmkV5QjAVNNtPcdljGi_aiTohq5AThPErjpBoyFg8O9kMa5U8kn4hCF'
        )
      `);
    }

    // Since FK references require valid company IDs, retrieve seeded companies
    const [existingJobs]: any = await conn.query('SELECT count(*) as count FROM jobs');
    
    // DEBUG: Log user count
    const [allUsers]: any = await conn.query('SELECT count(*) as count FROM users');
    console.log('[Database] Debug: Total users in MySQL:', allUsers[0].count);

    if (existingJobs[0].count === 0) {
      console.log('[Database Seeder] Table jobs is empty. Injecting baseline active test vacancy...');
      const [comps]: any = await conn.query('SELECT id FROM companies LIMIT 1');
      if (comps.length > 0) {
        const testCompanyId = comps[0].id;
        await conn.query(`
          INSERT INTO jobs (company_id, title, category, salary, location, job_type, experience_level, description, status)
          VALUES (?, 'Senior Frontend Developer', 'Software Engineering', 'NPR 120,000 - 150,000 / month', 'Kathmandu, Nepal (Onsite)', 'Full-time', 'Senior Level', 'We are seeking an expert Frontend Engineer to build robust products using React, TypeScript & Tailwind.', 'Active')
        `, [testCompanyId]);
      }
    }

    conn.release();
    useFallbackDb = false;
  } catch (error: any) {
    console.warn(`[Database] Live XAMPP MySQL is not accessible at ${DB_HOST}:${DB_PORT}. Error: ${error.message || error}`);
    console.warn(`[Database] Switching dynamically to high-speed Local File-System Database (db.json) for Cloud Ingress Preview.`);
    useFallbackDb = true;
    initFallbackFileDb();
  }
}

// -------------------------------------------------------------------------
// LOCAL FILE DATABASE ENGINE (Fallback schema replica)
// -------------------------------------------------------------------------
const FALLBACK_FILE_PATH = path.join(process.cwd(), 'db.json');

interface FallbackSchema {
  users: any[];
  companies: any[];
  jobs: any[];
  applications: any[];
  saved_jobs: any[];
}

function initFallbackFileDb() {
  if (!fs.existsSync(FALLBACK_FILE_PATH)) {
    const freshDb: FallbackSchema = {
      users: [
        {
          id: 1,
          full_name: 'Alexander',
          email: 'seeker@elevate.np',
          password: 'password123',
          role: 'user',
          phone: '9841223344',
          profile_image: 'https://api.dicebear.com/7.x/initials/svg?seed=Alexander',
          resume: 'cv-alexander.pdf',
          education: 'Kathmandu University (KU)',
          experience: 'Mid Level',
          skills: 'React, TypeScript, Node.js, Tailwind CSS',
          bio: 'Experienced full-stack development professional ready to join agile workspaces in Nepal.'
        }
      ],
      companies: [
        {
          id: 1,
          company_name: 'Code Art Web Tech',
          email: 'employer@elevate.np',
          password: 'password123',
          website: 'https://codeart.com.np',
          location: 'Kamaladi, Kathmandu',
          description: 'Premier web app craft shop and staffing agency partner.',
          logo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBnNiLwkoDRcrsrVHSrLHUd9RvNfs07odAtkiEroW5O7tVfrDhOwv8nByki9GZFjiMFnfI3LbwQOaasq6NzXKXL9OkXPMS6-sE_NNaeh-8JmpP0c-4TRhWJ6qoVwqhmM2fl1jpuAryycKLeKJ2fnYifFmvqa2AneT1UN01YzO3-wPPotv5igdGaBo5Mt_YmIwLEw0jPviR5uHXuLl9wOztIgDmkV5QjAVNNtPcdljGi_aiTohq5AThPErjpBoyFg8O9kMa5U8kn4hCF'
        }
      ],
      jobs: [
        {
          id: 1,
          company_id: 1,
          title: 'Senior Frontend Developer',
          category: 'Software Engineering',
          salary: 'NPR 120,000 - 150,000 / month',
          location: 'Kathmandu, Nepal (Onsite)',
          job_type: 'Full-time',
          experience_level: 'Senior Level',
          description: 'We are seeking an expert Frontend Engineer to build robust products using React, TypeScript & Tailwind.',
          status: 'Active',
          candidates_count: 0,
          created_at: new Date().toISOString()
        }
      ],
      applications: [],
      saved_jobs: []
    };
    fs.writeFileSync(FALLBACK_FILE_PATH, JSON.stringify(freshDb, null, 2), 'utf8');
    console.log('[Fallback DB] Created fresh file-replica database at:', FALLBACK_FILE_PATH);
  }
}

function readFallbackDb(): FallbackSchema {
  initFallbackFileDb();
  try {
    const data = fs.readFileSync(FALLBACK_FILE_PATH, 'utf8');
    return JSON.parse(data);
  } catch (e) {
    console.error('[Fallback DB] Error reading file database, recreating', e);
    fs.unlinkSync(FALLBACK_FILE_PATH);
    initFallbackFileDb();
    return JSON.parse(fs.readFileSync(FALLBACK_FILE_PATH, 'utf8'));
  }
}

function writeFallbackDb(db: FallbackSchema) {
  fs.writeFileSync(FALLBACK_FILE_PATH, JSON.stringify(db, null, 2), 'utf8');
}

// Initialize immediately
initDatabase();

// -------------------------------------------------------------------------
// DATABASE API EXPORTABLE METHODS
// -------------------------------------------------------------------------

export async function getJobs(): Promise<JobListing[]> {
  if (useFallbackDb) {
    const db = readFallbackDb();
    return db.jobs.map(job => {
      const company = db.companies.find(c => c.id === job.company_id) || {
        company_name: 'Elevate Workforce Partner',
        logo: 'E'
      };
      return {
        id: String(job.id),
        title: job.title,
        description: job.description,
        companyName: company.company_name,
        companyLogo: company.logo,
        location: job.location,
        category: job.category,
        jobType: job.job_type,
        experienceLevel: job.experience_level,
        salary: job.salary,
        status: job.status,
        postedAt: 'Just now',
        candidatesCount: job.candidates_count || 0
      };
    });
  } else {
    // MYSQL query
    const [rows]: any = await connectionPool!.query(`
      SELECT jobs.*, companies.company_name, companies.logo AS company_logo
      FROM jobs
      INNER JOIN companies ON jobs.company_id = companies.id
      ORDER BY jobs.created_at DESC
    `);
    
    return rows.map((job: any) => ({
      id: String(job.id),
      title: job.title,
      description: job.description,
      companyName: job.company_name,
      companyLogo: job.company_logo || 'C',
      location: job.location,
      category: job.category,
      jobType: job.job_type,
      experienceLevel: job.experience_level,
      salary: job.salary,
      status: job.status,
      postedAt: 'Live',
      candidatesCount: job.candidates_count || 0
    }));
  }
}

export async function createJob(job: {
  companyId: string;
  title: string;
  category: string;
  salary: string;
  location: string;
  jobType: string;
  experienceLevel: string;
  description: string;
}): Promise<JobListing> {
  const numericCompanyId = parseInt(job.companyId, 10) || 1;
  
  if (useFallbackDb) {
    const db = readFallbackDb();
    const newId = db.jobs.length > 0 ? Math.max(...db.jobs.map(j => j.id)) + 1 : 1;
    const newJobObj = {
      id: newId,
      company_id: numericCompanyId,
      title: job.title,
      category: job.category,
      salary: job.salary,
      location: job.location,
      job_type: job.jobType,
      experience_level: job.experienceLevel,
      description: job.description,
      status: 'Active',
      candidates_count: 0,
      created_at: new Date().toISOString()
    };
    db.jobs.push(newJobObj);
    writeFallbackDb(db);

    const comp = db.companies.find(c => c.id === numericCompanyId) || { company_name: 'Our Corp', logo: 'C' };
    return {
      id: String(newId),
      title: job.title,
      description: job.description,
      companyName: comp.company_name,
      companyLogo: comp.logo,
      location: job.location,
      category: job.category,
      jobType: job.jobType as any,
      experienceLevel: job.experienceLevel as any,
      salary: job.salary,
      status: 'Active',
      postedAt: 'Just now',
      candidatesCount: 0
    };
  } else {
    // MYSQL Create
    const [result]: any = await connectionPool!.query(
      `INSERT INTO jobs (company_id, title, category, salary, location, job_type, experience_level, description, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Active')`,
      [numericCompanyId, job.title, job.category, job.salary, job.location, job.jobType, job.experienceLevel, job.description]
    );

    const insertedId = result.insertId;
    const [compRows]: any = await connectionPool!.query('SELECT company_name, logo FROM companies WHERE id = ?', [numericCompanyId]);
    const company = compRows[0] || { company_name: 'Our Corp', logo: 'C' };

    return {
      id: String(insertedId),
      title: job.title,
      description: job.description,
      companyName: company.company_name,
      companyLogo: company.logo || 'C',
      location: job.location,
      category: job.category,
      jobType: job.jobType as any,
      experienceLevel: job.experienceLevel as any,
      salary: job.salary,
      status: 'Active',
      postedAt: 'Live',
      candidatesCount: 0
    };
  }
}

export async function updateJobStatus(id: string, status: string): Promise<void> {
  const numericId = parseInt(id, 10);
  if (useFallbackDb) {
    const db = readFallbackDb();
    db.jobs = db.jobs.map(j => j.id === numericId ? { ...j, status } : j);
    writeFallbackDb(db);
  } else {
    await connectionPool!.query('UPDATE jobs SET status = ? WHERE id = ?', [status, numericId]);
  }
}

export async function deleteJob(id: string): Promise<void> {
  const numericId = parseInt(id, 10);
  if (useFallbackDb) {
    const db = readFallbackDb();
    db.jobs = db.jobs.filter(j => j.id !== numericId);
    db.applications = db.applications.filter(a => a.job_id !== numericId);
    db.saved_jobs = db.saved_jobs.filter(s => s.job_id !== numericId);
    writeFallbackDb(db);
  } else {
    await connectionPool!.query('DELETE FROM jobs WHERE id = ?', [numericId]);
  }
}

// -------------------------------------------------------------------------
// USER & COMPANY (SEEKERS & EMPLOYERS) REPOSITORIES
// -------------------------------------------------------------------------

export async function getSeekerByEmail(email: string): Promise<any> {
  const lowerEmail = email.toLowerCase().trim();
  if (useFallbackDb) {
    const db = readFallbackDb();
    return db.users.find(u => u.email.toLowerCase() === lowerEmail) || null;
  } else {
    const [rows]: any = await connectionPool!.query('SELECT * FROM users WHERE email = ?', [lowerEmail]);
    return rows[0] || null;
  }
}

export async function registerSeeker(seeker: {
  fullName: string;
  email: string;
  passwordHash: string;
  phone: string;
  education: string;
  experience: string;
  skills: string;
  bio?: string;
  profile_image?: string;
}): Promise<any> {
  const lowerEmail = seeker.email.toLowerCase().trim();
  const avatar = seeker.profile_image || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(seeker.fullName)}`;

  if (useFallbackDb) {
    const db = readFallbackDb();
    const existing = db.users.find(u => u.email.toLowerCase() === lowerEmail);
    if (existing) throw new Error('An account with this email address is already registered.');

    const newId = db.users.length > 0 ? Math.max(...db.users.map(u => u.id)) + 1 : 1;
    const newUser = {
      id: newId,
      full_name: seeker.fullName,
      email: lowerEmail,
      password: seeker.passwordHash,
      role: 'user',
      phone: seeker.phone,
      education: seeker.education,
      experience: seeker.experience,
      skills: seeker.skills,
      bio: seeker.bio || 'Full-stack software engineer focusing on web client interfaces.',
      profile_image: avatar,
      created_at: new Date().toISOString()
    };
    db.users.push(newUser);
    writeFallbackDb(db);
    return newUser;
  } else {
    // MYSQL Seeker signup
    const [result]: any = await connectionPool!.query(
      `INSERT INTO users (full_name, email, password, role, phone, education, experience, skills, bio, profile_image)
       VALUES (?, ?, ?, 'user', ?, ?, ?, ?, ?, ?)`,
      [seeker.fullName, lowerEmail, seeker.passwordHash, seeker.phone, seeker.education, seeker.experience, seeker.skills, seeker.bio || '', avatar]
    );
    return {
      id: result.insertId,
      full_name: seeker.fullName,
      email: lowerEmail,
      phone: seeker.phone,
      education: seeker.education,
      experience: seeker.experience,
      skills: seeker.skills,
      bio: seeker.bio || '',
      profile_image: avatar
    };
  }
}

export async function updateSeekerProfile(email: string, profile: {
  fullName: string;
  phone: string;
  portfolioUrl: string;
  education: string;
  experience: string;
  skills: string;
  bio: string;
}): Promise<any> {
  const lowerEmail = email.toLowerCase().trim();
  if (useFallbackDb) {
    const db = readFallbackDb();
    const userIndex = db.users.findIndex(u => u.email.toLowerCase() === lowerEmail);
    if (userIndex === -1) throw new Error('User profile not found.');

    db.users[userIndex] = {
      ...db.users[userIndex],
      full_name: profile.fullName,
      phone: profile.phone,
      resume: profile.portfolioUrl, // map resume slot to web portfolio
      education: profile.education,
      experience: profile.experience,
      skills: profile.skills,
      bio: profile.bio
    };
    writeFallbackDb(db);
    return db.users[userIndex];
  } else {
    await connectionPool!.query(
      `UPDATE users 
       SET full_name = ?, phone = ?, resume = ?, education = ?, experience = ?, skills = ?, bio = ? 
       WHERE email = ?`,
      [profile.fullName, profile.phone, profile.portfolioUrl, profile.education, profile.experience, profile.skills, profile.bio, lowerEmail]
    );
    return await getSeekerByEmail(email);
  }
}

export async function getCompanyByEmail(email: string): Promise<any> {
  const lowerEmail = email.toLowerCase().trim();
  if (useFallbackDb) {
    const db = readFallbackDb();
    return db.companies.find(c => c.email.toLowerCase() === lowerEmail) || null;
  } else {
    const [rows]: any = await connectionPool!.query('SELECT * FROM companies WHERE email = ?', [lowerEmail]);
    return rows[0] || null;
  }
}

export async function registerCompany(company: {
  companyName: string;
  email: string;
  passwordHash: string;
  website: string;
  location: string;
  description: string;
  logo?: string;
}): Promise<any> {
  const lowerEmail = company.email.toLowerCase().trim();
  const logo = company.logo || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(company.companyName)}`;

  if (useFallbackDb) {
    const db = readFallbackDb();
    const existing = db.companies.find(c => c.email.toLowerCase() === lowerEmail);
    if (existing) throw new Error('A recruiter account with this email is already registered.');

    const newId = db.companies.length > 0 ? Math.max(...db.companies.map(c => c.id)) + 1 : 1;
    const newCompany = {
      id: newId,
      company_name: company.companyName,
      email: lowerEmail,
      password: company.passwordHash,
      website: company.website,
      location: company.location,
      description: company.description,
      logo: logo,
      created_at: new Date().toISOString()
    };
    db.companies.push(newCompany);
    writeFallbackDb(db);
    return newCompany;
  } else {
    // MYSQL Company Signup
    const [result]: any = await connectionPool!.query(
      `INSERT INTO companies (company_name, email, password, website, location, description, logo)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [company.companyName, lowerEmail, company.passwordHash, company.website, company.location, company.description, logo]
    );
    return {
      id: result.insertId,
      company_name: company.companyName,
      email: lowerEmail,
      website: company.website,
      location: company.location,
      description: company.description,
      logo: logo
    };
  }
}

// -------------------------------------------------------------------------
// APPLICATIONS SUBMISSIONS ENGINE
// -------------------------------------------------------------------------

export async function getApplications(): Promise<Application[]> {
  if (useFallbackDb) {
    const db = readFallbackDb();
    return db.applications.map(app => {
      const user = db.users.find(u => u.id === app.user_id) || { full_name: 'Active Candidate', email: 'c@elevate.np', profile_image: '', resume: '' };
      const job = db.jobs.find(j => j.id === app.job_id) || { title: 'IT Officer', company_id: 1 };
      const company = db.companies.find(c => c.id === job.company_id) || { company_name: 'Elevate Workforce', logo: 'E' };
      
      return {
        id: String(app.id),
        jobId: String(app.job_id),
        jobTitle: job.title,
        companyName: company.company_name,
        companyLogo: company.logo,
        seekerName: user.full_name,
        seekerEmail: user.email,
        seekerAvatar: user.profile_image,
        seekerEducation: app.seeker_education,
        seekerExperience: app.seeker_experience,
        matchPercentage: parseFloat(app.match_percentage) || 92.5,
        status: app.status,
        appliedDate: 'Just now',
        uploadedResume: app.resume || user.resume || 'resume.pdf'
      };
    });
  } else {
    // MYSQL Multi Join
    const [rows]: any = await connectionPool!.query(`
      SELECT 
        apps.id AS app_id,
        apps.job_id,
        apps.seeker_education,
        apps.seeker_experience,
        apps.match_percentage,
        apps.resume AS app_resume,
        apps.status AS app_status,
        u.full_name AS seeker_name,
        u.email AS seeker_email,
        u.profile_image AS seeker_avatar,
        u.resume AS user_resume,
        j.title AS job_title,
        c.company_name AS company_name,
        c.logo AS company_logo
      FROM applications apps
      INNER JOIN users u ON apps.user_id = u.id
      INNER JOIN jobs j ON apps.job_id = j.id
      INNER JOIN companies c ON j.company_id = c.id
      ORDER BY apps.applied_at DESC
    `);

    return rows.map((app: any) => ({
      id: String(app.app_id),
      jobId: String(app.job_id),
      jobTitle: app.job_title,
      companyName: app.company_name,
      companyLogo: app.company_logo || 'C',
      seekerName: app.seeker_name,
      seekerEmail: app.seeker_email,
      seekerAvatar: app.seeker_avatar || 'https://api.dicebear.com/7.x/initials/svg?seed=A',
      seekerEducation: app.seeker_education,
      seekerExperience: app.seeker_experience,
      matchPercentage: parseFloat(app.match_percentage) || 88.0,
      status: app.app_status,
      appliedDate: 'Live',
      uploadedResume: (app.app_resume && app.app_resume !== 'null' && app.app_resume !== 'resume.pdf') ? app.app_resume : (app.user_resume && app.user_resume !== 'resume.pdf' ? app.user_resume : null)
    }));
  }
}

export async function submitApplication(app: {
  userEmail: string;
  jobId: string;
  education: string;
  experience: string;
  matchPercentage: number;
  resume?: string;
}): Promise<Application> {
  const numericJobId = parseInt(app.jobId, 10);
  
  if (useFallbackDb) {
    const db = readFallbackDb();
    const user = db.users.find(u => u.email.toLowerCase() === app.userEmail.toLowerCase().trim());
    if (!user) throw new Error('User not found.');

    const newAppId = db.applications.length > 0 ? Math.max(...db.applications.map(a => a.id)) + 1 : 1;
    // Increment candidate counts in job listing
    db.jobs = db.jobs.map(j => j.id === numericJobId ? { ...j, candidates_count: (j.candidates_count || 0) + 1 } : j);

    const newAppObj = {
      id: newAppId,
      user_id: user.id,
      job_id: numericJobId,
      seeker_education: app.education,
      seeker_experience: app.experience,
      match_percentage: app.matchPercentage,
      resume: app.resume || user.resume || 'resume.pdf',
      status: 'Applied',
      applied_at: new Date().toISOString()
    };
    db.applications.push(newAppObj);
    writeFallbackDb(db);

    const job = db.jobs.find(j => j.id === numericJobId)!;
    const comp = db.companies.find(c => c.id === job.company_id)!;

    return {
      id: String(newAppId),
      jobId: app.jobId,
      jobTitle: job.title,
      companyName: comp.company_name,
      companyLogo: comp.logo,
      seekerName: user.full_name,
      seekerEmail: user.email,
      seekerAvatar: user.profile_image,
      seekerEducation: app.education,
      seekerExperience: app.experience,
      matchPercentage: app.matchPercentage,
      status: 'Applied',
      appliedDate: 'Just now',
      uploadedResume: app.resume || user.resume || 'resume.pdf'
    };
  } else {
    // MYSQL Write Application
    const [userRows]: any = await connectionPool!.query('SELECT id, full_name, profile_image, resume FROM users WHERE email = ?', [app.userEmail.trim()]);
    const user = userRows[0];
    if (!user) throw new Error('User entity reference mismatch.');

    // Write application record
    const resumeToSave = app.resume && app.resume !== 'null' ? app.resume : (user.resume && user.resume !== 'null' ? user.resume : 'resume.pdf');
    console.log(`[Database] Inserting application: user_id=${user.id}, job_id=${numericJobId}, resume=${resumeToSave}`);
    
    const [result]: any = await connectionPool!.query(
      `INSERT INTO applications (user_id, job_id, seeker_education, seeker_experience, match_percentage, resume, status)
       VALUES (?, ?, ?, ?, ?, ?, 'Applied')`,
      [user.id, numericJobId, app.education, app.experience, app.matchPercentage, resumeToSave]
    );

    // Update candidate count on jobs
    await connectionPool!.query('UPDATE jobs SET candidates_count = candidates_count + 1 WHERE id = ?', [numericJobId]);

    const [jobRows]: any = await connectionPool!.query(`
      SELECT j.title, c.company_name, c.logo AS company_logo
      FROM jobs j
      INNER JOIN companies c ON j.company_id = c.id
      WHERE j.id = ?
    `, [numericJobId]);
    const job = jobRows[0] || { title: 'Vacancy', company_name: 'Recruiter', company_logo: 'C' };

    return {
      id: String(result.insertId),
      jobId: app.jobId,
      jobTitle: job.title,
      companyName: job.company_name,
      companyLogo: job.company_logo || 'C',
      seekerName: user.full_name,
      seekerEmail: app.userEmail.trim(),
      seekerAvatar: user.profile_image,
      seekerEducation: app.education,
      seekerExperience: app.experience,
      matchPercentage: app.matchPercentage,
      status: 'Applied',
      appliedDate: 'Live',
      uploadedResume: app.resume || user.resume || 'resume.pdf'
    };
  }
}

export async function deleteApplication(appId: string): Promise<void> {
  const numericId = parseInt(appId, 10);
  if (useFallbackDb) {
    const db = readFallbackDb();
    // find job ref to decrement
    const appRecord = db.applications.find(a => a.id === numericId);
    if (appRecord) {
      db.jobs = db.jobs.map(j => j.id === appRecord.job_id ? { ...j, candidates_count: Math.max(0, (j.candidates_count || 1) - 1) } : j);
    }
    db.applications = db.applications.filter(a => a.id !== numericId);
    writeFallbackDb(db);
  } else {
    // Look up job id
    const [appRows]: any = await connectionPool!.query('SELECT job_id FROM applications WHERE id = ?', [numericId]);
    if (appRows.length > 0) {
      const jobId = appRows[0].job_id;
      await connectionPool!.query('DELETE FROM applications WHERE id = ?', [numericId]);
      await connectionPool!.query('UPDATE jobs SET candidates_count = GREATEST(0, candidates_count - 1) WHERE id = ?', [jobId]);
    }
  }
}

export async function updateApplicationStatus(appId: string, status: string): Promise<void> {
  const numericId = parseInt(appId, 10);
  if (useFallbackDb) {
    const db = readFallbackDb();
    db.applications = db.applications.map(a => a.id === numericId ? { ...a, status } : a);
    writeFallbackDb(db);
  } else {
    await connectionPool!.query('UPDATE applications SET status = ? WHERE id = ?', [status, numericId]);
  }
}
