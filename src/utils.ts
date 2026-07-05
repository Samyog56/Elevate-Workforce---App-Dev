/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SeekerProfile } from './types';

/**
 * Validates whether a Job Seeker's profile is fully completed.
 * Checks for vital fields such as Name, Phone, Education, Experience, Skills, and Bio.
 */
export function isProfileComplete(profile: SeekerProfile | null): { 
  complete: boolean; 
  missing: string[]; 
  percentage: number;
} {
  if (!profile) {
    return { complete: false, missing: ['Please log in first'], percentage: 0 };
  }

  const missing: string[] = [];
  let score = 0;
  const totalChecks = 6;

  // Check 1: Name
  if (profile.name && profile.name.trim().length > 0) {
    score += 1;
  } else {
    missing.push('Full Name');
  }

  // Check 2: Phone
  if (profile.phone && profile.phone.trim().length >= 8) {
    score += 1;
  } else {
    missing.push('Contact Phone Number (at least 8 digits)');
  }

  // Check 3: Education
  if (profile.education && profile.education.trim().length > 3) {
    score += 1;
  } else {
    missing.push('Education & Degrees');
  }

  // Check 4: Experience
  if (profile.experience && profile.experience.trim().length > 0) {
    score += 1;
  } else {
    missing.push('Experience Level');
  }

  // Check 5: Skills
  const hasSkills = profile.skills && profile.skills.filter(s => s.trim().length > 0).length > 0;
  if (hasSkills) {
    score += 1;
  } else {
    missing.push('Technical Skills (at least one tag)');
  }

  // Check 6: Bio length
  const bioWordsCount = profile.bio ? profile.bio.trim().split(/\s+/).filter(Boolean).length : 0;
  if (profile.bio && profile.bio.trim().length >= 15 && bioWordsCount >= 3) {
    score += 1;
  } else {
    missing.push('Professional Summary / Bio (min 15 characters and at least 3 words)');
  }

  const percentage = Math.round((score / totalChecks) * 100);

  return {
    complete: score === totalChecks,
    missing,
    percentage
  };
}
