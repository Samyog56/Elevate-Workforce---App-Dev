/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Role = 'Public' | 'JobSeeker' | 'Employer';

export interface Company {
  id: string;
  name: string;
  logo: string;
  location: string;
}

export interface JobListing {
  id: string;
  title: string;
  description: string;
  companyName: string;
  companyLogo: string;
  location: string;
  category: string;
  jobType: 'Full-time' | 'Part-time' | 'Contract' | 'Remote';
  experienceLevel: 'Entry Level' | 'Mid Level' | 'Senior Level';
  salary: string;
  status: 'Active' | 'Paused';
  postedAt: string;
  candidatesCount: number;
}

export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  companyLogo: string;
  seekerName: string;
  seekerEmail: string;
  seekerAvatar: string;
  seekerEducation?: string;
  seekerExperience?: string;
  matchPercentage: number;
  status: 'New' | 'Reviewing' | 'Interviewing' | 'Applied' | 'Rejected' | 'Shortlisted' | 'Hired';
  appliedDate: string;
  uploadedResume?: string;
}

export interface SeekerProfile {
  name: string;
  email: string;
  avatar: string;
  phone?: string;
  portfolioUrl?: string;
  resumeUploaded: boolean;
  education: string;
  experience: string;
  skills: string[];
  bio?: string;
}
