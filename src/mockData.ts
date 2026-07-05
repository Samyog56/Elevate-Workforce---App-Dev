import { JobListing, Application, SeekerProfile } from './types';

export const INITIAL_SEEKER_PROFILE: SeekerProfile = {
  name: '',
  email: '',
  avatar: '',
  portfolioUrl: '',
  resumeUploaded: false,
  education: '',
  experience: '',
  skills: [],
};

export const INITIAL_JOB_LISTINGS: JobListing[] = [];

export const INITIAL_EMPLOYER_JOBS: JobListing[] = [];

export const INITIAL_SEEKER_APPLICATIONS: Application[] = [];

export const INITIAL_EMPLOYER_APPLICANTS: Application[] = [];
