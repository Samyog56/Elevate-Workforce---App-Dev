/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  CheckCircle, 
  MapPin, 
  Sparkles, 
  Calendar, 
  ArrowRight, 
  TrendingUp, 
  School, 
  GraduationCap, 
  Star, 
  Sliders, 
  MoreVertical,
  CheckCircle2,
  Trash2,
  BookmarkCheck,
  Building2,
  Activity,
  Award
} from 'lucide-react';
import { Application, SeekerProfile, JobListing } from '../types';
import JobDetailModal from './JobDetailModal';

interface SeekerDashboardProps {
  seekerProfile: SeekerProfile;
  applications: Application[]; // Alexander's applications
  onNavigateToJobs: () => void;
  onSetSeekerProfile: React.Dispatch<React.SetStateAction<SeekerProfile>>;
  onCancelApplication: (id: string) => void | Promise<void>;
  onQuickApplyListing: (job: JobListing) => void | Promise<void>;
  jobListings: JobListing[];
  savedJobIds?: string[];
  onToggleSaveJob?: (jobId: string) => void;
  onApplyJob: (job: JobListing, customLetter?: string, resumeFileName?: string) => Promise<void> | void;
}

export default function SeekerDashboard({
  seekerProfile,
  applications,
  onNavigateToJobs,
  onSetSeekerProfile,
  onCancelApplication,
  onQuickApplyListing,
  jobListings,
  savedJobIds,
  onToggleSaveJob,
  onApplyJob
}: SeekerDashboardProps) {

  const [completedProfile, setCompletedProfile] = React.useState(seekerProfile.resumeUploaded);
  const [profileStrength, setProfileStrength] = React.useState(completedProfile ? 100 : 85);
  const [activeMenuId, setActiveMenuId] = React.useState<string | null>(null);
  const [selectedJobForDetail, setSelectedJobForDetail] = React.useState<JobListing | null>(null);

  const handleCompleteProfileClick = () => {
    onSetSeekerProfile(prev => ({
      ...prev,
      resumeUploaded: true,
      skills: [...prev.skills, 'System Design', 'Cloud Apps']
    }));
    setCompletedProfile(true);
    setProfileStrength(100);
  };

  // Dinamically recommend jobs from current active list
  const recommendedJobs = React.useMemo(() => {
    return jobListings
      .filter(job => job.status === 'Active' && !applications.some(app => app.jobId === job.id))
      .sort((a, b) => {
        const aSkillsMatch = seekerProfile.skills.filter(s => 
          a.title.toLowerCase().includes(s.toLowerCase()) || 
          a.description.toLowerCase().includes(s.toLowerCase())
        ).length;
        const bSkillsMatch = seekerProfile.skills.filter(s => 
          b.title.toLowerCase().includes(s.toLowerCase()) || 
          b.description.toLowerCase().includes(s.toLowerCase())
        ).length;
        return bSkillsMatch - aSkillsMatch;
      })
      .slice(0, 3);
  }, [jobListings, applications, seekerProfile.skills]);

  const interviewingApps = React.useMemo(() => {
    return applications.filter(a => a.status === 'Interviewing');
  }, [applications]);
  const interviewCount = interviewingApps.length;

  return (
    <div className="space-y-8 text-left">
      {/* Top Welcome Title */}
      <div className="flex justify-between items-center bg-white border-b border-outline-variant px-10 py-8 relative overflow-hidden -mx-10 -mt-8">
        <div className="absolute right-0 top-0 h-full w-1/3 dhaka-pattern opacity-10 pointer-events-none" style={{ maskImage: 'linear-gradient(to left, black, transparent)' }}></div>
        <div className="relative z-10">
          <h1 className="text-3xl font-bold text-primary mb-2">Hello, {seekerProfile.name}</h1>
          <p className="text-on-surface-variant text-sm">Here is what's happening with your job search today.</p>
        </div>
      </div>

      {/* Bento Grid Analytics cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile completion block */}
        <div className="bg-white border border-outline-variant p-6 rounded-2xl flex flex-col justify-between shadow-sm relative overflow-hidden">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Profile Strength</h3>
              <span className="text-secondary font-bold text-sm">{profileStrength}%</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full mb-5">
              <div 
                className="bg-secondary h-full rounded-full transition-all duration-500" 
                style={{ width: `${profileStrength}%` }}
              ></div>
            </div>
            <p className="text-sm text-on-surface leading-normal mb-5">
              {profileStrength === 100 
                ? 'Excellent! Your profile is complete and optimized for local & international hiring partners.'
                : "You're almost there! Add your custom portfolio and secondary dev skills to reach 100%."
              }
            </p>
          </div>
          {profileStrength < 100 ? (
            <button 
              onClick={handleCompleteProfileClick}
              className="text-secondary font-semibold text-xs flex items-center gap-1 hover:underline text-left mt-auto cursor-pointer"
            >
              Complete Profile <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <span className="text-secondary text-xs font-bold flex items-center gap-1.5 mt-auto">
              ✓ Profile fully optimized
            </span>
          )}
        </div>

        {/* Active Application Counters */}
        <div className="bg-white border border-outline-variant p-6 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-4">Active Applications</h3>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-extrabold text-primary">{applications.length}</span>
              <span className="text-on-secondary-container bg-secondary-container px-2.5 py-0.5 rounded-md text-xs font-semibold">
                +2 this week
              </span>
            </div>
          </div>
          <p className="mt-4 text-xs text-on-surface-variant font-sans">Keep the momentum going! Recruiters are actively reviewing.</p>
        </div>

        {/* Interview Invites cards */}
        <div className="bg-white border border-outline-variant p-6 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-4 font-sans">Interview Invites</h3>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-extrabold text-primary font-mono">{String(interviewCount).padStart(2, '0')}</span>
            </div>
          </div>
          {interviewCount > 0 ? (
            <p className="mt-4 text-xs text-secondary-container-on bg-secondary/5 p-2 border border-secondary/10 rounded-lg text-secondary font-semibold leading-relaxed">
              Next up: Interview for <strong className="text-primary">{interviewingApps[0].jobTitle}</strong> at {interviewingApps[0].companyName}.
            </p>
          ) : (
            <p className="mt-4 text-xs text-on-surface-variant leading-relaxed">
              No interview invitations yet. Once hiring representatives select you for an interview, updates appear here.
            </p>
          )}
        </div>
      </div>

      {/* Main Row layout: Applications List & Recommended list side-by-side */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Table list of jobs applied */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-primary">My Applications</h2>
            <button onClick={onNavigateToJobs} className="text-secondary font-semibold text-xs hover:underline">
              View All Vacancies
            </button>
          </div>

          <div className="bg-white border border-outline-variant rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 border-b border-outline-variant">
                  <tr>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Company &amp; Role</th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Date Applied</th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Status</th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-on-surface-variant text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {applications.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-sm text-on-surface-variant">
                        No applications submitted yet. Click "Find Jobs" to start applying!
                      </td>
                    </tr>
                  ) : (
                    applications.map((app) => {
                      // Status colors matching standard template
                      let badgeStyle = 'bg-slate-100 text-on-surface-variant';
                      if (app.status === 'Applied') badgeStyle = 'bg-tertiary-fixed text-primary';
                      if (app.status === 'Interviewing') badgeStyle = 'bg-secondary-container text-on-secondary-container';
                      if (app.status === 'Reviewing') badgeStyle = 'bg-primary-fixed text-on-primary-fixed';
                      if (app.status === 'Rejected') badgeStyle = 'bg-error-container text-on-error-container';
                      if (app.status === 'Shortlisted') badgeStyle = 'bg-secondary-fixed text-on-secondary-fixed';
                      if (app.status === 'Hired') badgeStyle = 'bg-emerald-100 text-emerald-800';

                      return (
                        <tr key={app.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-3">
                              {app.companyLogo.length === 1 ? (
                                <div className="w-10 h-10 bg-primary-container text-primary-fixed rounded-xl flex items-center justify-center font-bold font-sans">
                                  {app.companyLogo}
                                </div>
                              ) : (
                                <div className="w-10 h-10 bg-surface border border-outline-variant rounded-xl overflow-hidden flex items-center justify-center p-1.5 shrink-0">
                                  <img 
                                    className="w-full h-full object-contain" 
                                    src={app.companyLogo} 
                                    alt={app.companyName}
                                    referrerPolicy="no-referrer"
                                  />
                                </div>
                              )}
                              <div>
                                <p className="font-semibold text-sm text-on-surface">{app.jobTitle}</p>
                                <p className="text-xs text-on-surface-variant">{app.companyName}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-5 text-sm text-on-surface-variant">{app.appliedDate}</td>
                          <td className="px-6 py-5">
                            <span className={`px-3 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider ${badgeStyle}`}>
                              {app.status}
                            </span>
                          </td>
                          <td className="px-6 py-5 text-right relative">
                            <button 
                              onClick={() => setActiveMenuId(activeMenuId === app.id ? null : app.id)}
                              className="p-1 rounded-lg hover:bg-slate-100 text-outline transition"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>
                            {activeMenuId === app.id && (
                              <div className="absolute right-6 top-12 bg-white border border-outline-variant rounded-xl shadow-lg z-30 py-1.5 w-40 text-left">
                                <button 
                                  onClick={() => {
                                    onCancelApplication(app.id);
                                    setActiveMenuId(null);
                                  }}
                                  className="w-full px-4 py-2 hover:bg-red-50 text-error flex items-center gap-2 text-xs font-medium"
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Cancel Application
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sidebar Recommended list of Framer and Linear */}
        <div className="lg:col-span-4 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-primary">For You</h2>
            <span className="text-xs text-outline cursor-pointer hover:text-secondary">Explore recommended</span>
          </div>

          <div className="space-y-4">
            {recommendedJobs.length === 0 ? (
              <div className="p-6 rounded-2xl bg-slate-50 border border-dashed border-outline-variant text-center">
                <p className="text-xs text-on-surface-variant font-medium">No active vacancies left to recommend at the moment.</p>
                <button 
                  onClick={onNavigateToJobs}
                  className="mt-3 text-secondary hover:underline font-bold text-[11px] uppercase tracking-wider block mx-auto"
                >
                  Explore Public Finder
                </button>
              </div>
            ) : (
              recommendedJobs.map((job) => {
                const isApplied = applications.some(a => a.jobId === job.id);
                return (
                  <div 
                    key={job.id} 
                    onClick={() => setSelectedJobForDetail(job)}
                    className="bg-white border border-outline-variant p-5 rounded-2xl shadow-sm transition hover:shadow-md hover:border-secondary/50 cursor-pointer group text-left"
                  >
                    <div className="flex justify-between items-start mb-4">
                      {job.companyLogo.length === 1 ? (
                        <div className="w-12 h-12 rounded-xl bg-primary-container text-primary-fixed overflow-hidden flex items-center justify-center font-bold text-lg">
                          {job.companyLogo}
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-slate-50 border border-outline-variant overflow-hidden flex items-center justify-center p-1.5">
                          <img 
                            src={job.companyLogo} 
                            alt={job.companyName} 
                            className="w-full h-full object-contain" 
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      )}
                      <span className="bg-secondary/10 text-secondary px-2.5 py-1 rounded-md text-[10px] uppercase font-bold tracking-wider">
                        Real-time
                      </span>
                    </div>
                    <h4 className="font-bold text-base text-primary mb-1 group-hover:text-secondary transition-colors truncate">
                      {job.title}
                    </h4>
                    <p className="text-xs text-on-surface-variant font-medium mb-4">{job.companyName} • {job.location}</p>
                    
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      <span className="px-2.5 py-1 bg-slate-50 text-[10px] font-semibold text-on-surface-variant rounded-md">{job.jobType}</span>
                      <span className="px-2.5 py-1 bg-slate-50 text-[10px] font-semibold text-on-surface-variant rounded-md">{job.category}</span>
                      <span className="px-2.5 py-1 bg-slate-50 text-[10px] font-semibold text-on-secondary-container rounded-md">{job.salary}</span>
                    </div>
 
                    {isApplied ? (
                      <button 
                        disabled
                        onClick={(e) => e.stopPropagation()}
                        className="w-full py-2.5 bg-slate-100 text-outline rounded-xl text-xs font-bold"
                      >
                        Applied ✓
                      </button>
                    ) : (
                      <button 
                        onClick={(e) => { e.stopPropagation(); setSelectedJobForDetail(job); }}
                        className="w-full py-2.5 border border-secondary text-secondary hover:bg-secondary hover:text-white rounded-xl text-xs font-bold transition duration-300"
                      >
                        Apply Now
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
 
      </div>
 
      {/* Premium upgrade ribbon banner */}
      <section className="bg-primary-container rounded-2xl p-8 relative overflow-hidden text-on-primary">
        <div className="absolute inset-0 dhaka-pattern opacity-5 pointer-events-none"></div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div className="max-w-xl text-left">
            <h3 className="text-xl lg:text-2xl font-bold mb-2 text-white">Elevate your visibility with Premium.</h3>
            <p className="text-sm text-primary-fixed opacity-95">Get featured at the top of recruiter searches and receive weekly career insights tailored to your profile.</p>
          </div>
          <button 
            onClick={() => alert("Congratulations! You've triggered the premium simulation. Recruiters will now see your profile highlighted!")}
            className="px-8 py-3.5 bg-secondary hover:brightness-115 text-on-secondary rounded-xl text-xs font-bold tracking-wide shadow-lg hover:scale-105 active:scale-95 transition"
          >
            Upgrade Now
          </button>
        </div>
      </section>

      {selectedJobForDetail && (
        <JobDetailModal
          job={selectedJobForDetail}
          isOpen={true}
          onClose={() => setSelectedJobForDetail(null)}
          role="JobSeeker"
          seekerProfile={seekerProfile}
          onApplyJob={async (job, coverLetter, resumeFileName) => {
            await onApplyJob(job, coverLetter, resumeFileName);
            setSelectedJobForDetail(null);
          }}
          appliedJobIds={applications.map(sa => sa.jobId)}
          savedJobIds={savedJobIds || []}
          onToggleSaveJob={onToggleSaveJob || (() => {})}
        />
      )}
 
    </div>
  );
}
