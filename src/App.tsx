/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Briefcase, 
  User, 
  Building2, 
  Upload, 
  Settings, 
  HelpCircle, 
  Globe, 
  Share2, 
  ShieldCheck, 
  Menu, 
  X,
  Bell,
  ArrowUpRight,
  Info,
  Layers
} from 'lucide-react';

import { Role, JobListing, Application, SeekerProfile } from './types';
import { 
  INITIAL_SEEKER_PROFILE, 
  INITIAL_JOB_LISTINGS, 
  INITIAL_EMPLOYER_JOBS, 
  INITIAL_SEEKER_APPLICATIONS, 
  INITIAL_EMPLOYER_APPLICANTS 
} from './mockData';

import PublicLanding from './components/PublicLanding';
import FindJobs from './components/FindJobs';
import SeekerDashboard from './components/SeekerDashboard';
import EmployerDashboard from './components/EmployerDashboard';
import Login from './components/Login';
import SeekerProfileEdit from './components/SeekerProfileEdit';

export default function App() {
  // Authentication & Session States
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);
  const [currentUser, setCurrentUser] = React.useState<{ role: 'JobSeeker' | 'Employer'; email: string; name: string } | null>(null);
  const [loginRole, setLoginRole] = React.useState<'JobSeeker' | 'Employer'>('JobSeeker');

  // State Harnesses
  const [role, setRole] = React.useState<Role>('Public');
  const [publicView, setPublicView] = React.useState<'home' | 'find-jobs' | 'login'>('home');
  const [seekerActiveTab, setSeekerActiveTab] = React.useState<'dashboard' | 'applications' | 'profile'>('dashboard');
  const [employerActiveTab, setEmployerActiveTab] = React.useState<'dashboard' | 'applicants'>('dashboard');

  // Interactive Live Data
  const [seekerProfile, setSeekerProfile] = React.useState<SeekerProfile>(INITIAL_SEEKER_PROFILE);
  const [jobListings, setJobListings] = React.useState<JobListing[]>(INITIAL_JOB_LISTINGS);
  const [allApplications, setAllApplications] = React.useState<Application[]>([]);
  const [savedJobIds, setSavedJobIds] = React.useState<string[]>([]); // Initial saved state

  // Dynamically compute specialized segments for roles to ensure synchronized updates
  const employerJobs = React.useMemo(() => {
    if (role === 'Employer' && currentUser) {
      return jobListings.filter(job => job.companyName === currentUser.name);
    }
    return [];
  }, [jobListings, role, currentUser]);

  const seekerApplications = React.useMemo(() => {
    if (role === 'JobSeeker' && currentUser) {
      return allApplications.filter(app => app.seekerEmail === currentUser.email);
    }
    return [];
  }, [allApplications, role, currentUser]);

  const employerApplicants = React.useMemo(() => {
    if (role === 'Employer' && currentUser) {
      return allApplications.filter(app => app.companyName === currentUser.name);
    }
    return [];
  }, [allApplications, role, currentUser]);

  // Load database structures on startup & transition changes
  const loadData = async () => {
    try {
      const resJobs = await fetch('/api/jobs');
      if (resJobs.ok) {
        const jobs = await resJobs.json();
        setJobListings(jobs);
      }
      const resApps = await fetch('/api/applications');
      if (resApps.ok) {
        const apps = await resApps.json();
        setAllApplications(apps);
      }
    } catch (err) {
      console.error('Failed to pre-load full-stack database tables:', err);
    }
  };

  React.useEffect(() => {
    loadData();
  }, [role, currentUser]);

  // Search parameters standard states
  const [searchTerm, setSearchTerm] = React.useState('');
  const [searchLocation, setSearchLocation] = React.useState('');
  const [filterCategory, setFilterCategory] = React.useState('All Categories');
  const [filterExperience, setFilterExperience] = React.useState('Mid Level');

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  // Navigation callbacks
  const handleNavigateToJobs = () => {
    setPublicView('find-jobs');
  };

  const handleSearchTrigger = (title: string, loc: string) => {
    setSearchTerm(title);
    setSearchLocation(loc);
    setPublicView('find-jobs');
  };

  // Toggle saving a job
  const handleToggleSaveJob = (jobId: string) => {
    if (savedJobIds.includes(jobId)) {
      setSavedJobIds(savedJobIds.filter(id => id !== jobId));
    } else {
      setSavedJobIds([...savedJobIds, jobId]);
    }
  };

  // Live Application submission
  const handleApplyToJob = async (job: JobListing, customLetter?: string, resumeFileName?: string) => {
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userEmail: seekerProfile.email,
          jobId: job.id,
          education: seekerProfile.education || 'Master Degree',
          experience: seekerProfile.experience || 'Experienced',
          matchPercentage: Math.floor(Math.random() * 15) + 81,
          resume: resumeFileName || seekerProfile.portfolioUrl || 'resume.pdf'
        })
      });

      if (res.ok) {
        await loadData();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to submit application.');
      }
    } catch (err) {
      console.error('Submit application failed:', err);
    }
  };

  // Cancel an application in Alexander's list
  const handleCancelApplicationInSeeker = async (id: string) => {
    try {
      const res = await fetch(`/api/applications/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        await loadData();
      }
    } catch (err) {
      console.error('Delete app error:', err);
    }
  };

  // Quick apply right from Seeker recommend sidebar list (Framer, Linear)
  const handleQuickApplyListing = async (job: JobListing) => {
    await handleApplyToJob(job);
    alert(`Successfully applied to ${job.title} at ${job.companyName}!`);
  };

  // Employer post a new vacancy
  const handleAddEmployerJob = async (newJob: Omit<JobListing, 'id' | 'postedAt' | 'candidatesCount'>) => {
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyEmail: currentUser?.email,
          title: newJob.title,
          category: newJob.category,
          salary: newJob.salary,
          location: newJob.location,
          jobType: newJob.jobType,
          experienceLevel: newJob.experienceLevel,
          description: newJob.description
        })
      });

      if (res.ok) {
        await loadData();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to post new job.');
      }
    } catch (err) {
      console.error('Post job failure:', err);
    }
  };

  const handleUpdateEmployerJobStatus = async (id: string, newStatus: JobListing['status']) => {
    try {
      const res = await fetch(`/api/jobs/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        await loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteEmployerJob = async (id: string) => {
    try {
      const res = await fetch(`/api/jobs/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        await loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateApplicantStatus = async (appId: string, status: Application['status']) => {
    console.log(`[App] handleUpdateApplicantStatus: appId=${appId}, status=${status}`);
    try {
      const res = await fetch(`/api/applications/${appId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      console.log(`[App] API call returned: ${res.status}`);
      if (res.ok) {
        await loadData();
      } else {
        const err = await res.json();
        console.error("Failed to update status:", err);
        alert(err.error || "Failed to update status.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setRole('Public');
    setPublicView('home');
  };

  const handleLoginSuccess = (
    userRole: 'JobSeeker' | 'Employer', 
    email: string, 
    name: string,
    registrationDetails?: {
      phone?: string;
      education?: string;
      experience?: string;
      skills?: string[];
      companyLocation?: string;
      companyWebsite?: string;
      companyDesc?: string;
    }
  ) => {
    setIsLoggedIn(true);
    setCurrentUser({ role: userRole, email, name });
    setRole(userRole);
    if (userRole === 'JobSeeker') {
      setSeekerActiveTab('dashboard');
      setSeekerProfile({
        name,
        email,
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
        phone: registrationDetails?.phone || '9841334455',
        portfolioUrl: registrationDetails?.companyWebsite || 'https://github.com/' + name.toLowerCase().replace(/\s+/g, ''),
        resumeUploaded: !!registrationDetails,
        education: registrationDetails?.education || 'Tribhuvan University (IOE) \'23',
        experience: registrationDetails?.experience || 'Mid Level',
        skills: registrationDetails?.skills || ['React', 'TypeScript', 'Node.js', 'Tailwind CSS'],
        bio: registrationDetails?.companyDesc || 'Full-stack software developer focusing on modern web interfaces and scalable backend services.',
      });
    } else {
      setEmployerActiveTab('dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans select-none antialiased">
      
      {/* CORE FRAMEWORK RENDERING BY ROLE */}
      {role === 'Public' ? (
        // PUBLIC FACING VISUAL (Screens 1 and 2 mockup)
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <header className="bg-surface sticky top-0 w-full z-40 border-b border-outline-variant shadow-xs">
            <div className="flex justify-between items-center px-10 w-full max-w-7xl mx-auto h-16">
              <div className="flex items-center gap-8 text-left">
                <span 
                  onClick={() => setPublicView('home')}
                  className="text-xl font-extrabold text-primary cursor-pointer tracking-tight font-sans"
                >
                  Elevate Workforce
                </span>
                <nav className="hidden md:flex gap-6 items-center text-sm font-semibold">
                  <button 
                    onClick={() => {
                      setPublicView('find-jobs');
                    }}
                    className={`transition shrink-0 ${
                      publicView === 'find-jobs' 
                        ? 'text-secondary border-b-2 border-secondary pb-1' 
                        : 'text-on-surface-variant hover:text-secondary'
                    }`}
                  >
                    Find Jobs
                  </button>
                  <button 
                    onClick={() => {
                      if (isLoggedIn && currentUser?.role === 'Employer') {
                        setRole('Employer');
                        setEmployerActiveTab('dashboard');
                      } else {
                        setLoginRole('Employer');
                        setPublicView('login');
                      }
                    }}
                    className="text-on-surface-variant hover:text-secondary transition shrink-0"
                  >
                    Hire Talent
                  </button>
                  <button 
                    onClick={() => setPublicView('home')}
                    className="text-on-surface-variant hover:text-secondary transition shrink-0"
                  >
                    About Us
                  </button>
                </nav>
              </div>

              <div className="flex items-center gap-4">
                {isLoggedIn ? (
                  <button 
                    onClick={() => {
                      setRole(currentUser?.role || 'JobSeeker');
                    }}
                    className="hidden sm:flex items-center gap-2 text-primary font-bold text-sm bg-primary/5 hover:bg-primary/10 px-4 py-2 rounded-xl border border-primary/10 transition cursor-pointer"
                  >
                    <User className="w-4 h-4 shrink-0 text-secondary" />
                    <span>{currentUser?.name} Dashboard</span>
                  </button>
                ) : (
                  <button 
                    onClick={() => {
                      setLoginRole('JobSeeker');
                      setPublicView('login');
                    }}
                    className="hidden sm:block text-on-surface-variant font-semibold text-sm hover:text-secondary transition cursor-pointer"
                  >
                    Log In
                  </button>
                )}

                {isLoggedIn ? (
                  <button 
                    onClick={handleLogout}
                    className="bg-red-50 text-red-650 hover:bg-red-100 border border-red-100 px-5 py-2.5 rounded-xl font-semibold text-xs transition duration-300 shadow-sm shrink-0"
                  >
                    Log Out
                  </button>
                ) : (
                  <button 
                    onClick={() => {
                      setLoginRole('Employer');
                      setPublicView('login');
                    }}
                    className="bg-secondary text-white px-6 py-2.5 rounded-xl font-semibold text-xs hover:bg-on-secondary-container transition duration-300 shadow-sm shrink-0"
                  >
                    Post a Job
                  </button>
                )}
              </div>
            </div>
          </header>

          {/* Dynamic Content */}
          <main className="flex-1">
            {publicView === 'login' ? (
              <Login 
                initialRole={loginRole}
                onLoginSuccess={handleLoginSuccess}
                onBackToHome={() => setPublicView('home')}
              />
            ) : publicView === 'home' ? (
              <PublicLanding 
                onSearchChange={handleSearchTrigger}
                onNavigateToJobs={handleNavigateToJobs}
                onPostJobClick={() => {
                  if (isLoggedIn && currentUser?.role === 'Employer') {
                    setRole('Employer');
                    setEmployerActiveTab('dashboard');
                  } else {
                    setLoginRole('Employer');
                    setPublicView('login');
                  }
                }}
              />
            ) : (
              <FindJobs 
                jobListings={jobListings}
                seekerProfile={seekerProfile}
                onApplyJob={handleApplyToJob}
                appliedJobIds={seekerApplications.map(sa => sa.jobId)}
                savedJobIds={savedJobIds}
                onToggleSaveJob={handleToggleSaveJob}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                searchLocation={searchLocation}
                setSearchLocation={setSearchLocation}
                filterCategory={filterCategory}
                setFilterCategory={setFilterCategory}
                filterExperience={filterExperience}
                setFilterExperience={setFilterExperience}
              />
            )}
          </main>
        </div>
      ) : (
        // DASHBOARDS VIEWPORTS (Screens 3 and 4 dashboard layout templates)
        <div className="flex-grow flex flex-col md:flex-row">
          
          {/* Persistent left dashboard visual sidebar layout */}
          <aside className="w-full md:w-64 bg-surface-container-low border-b md:border-b-0 md:border-r border-outline-variant p-6 flex flex-col text-left shrink-0">
            <div className="mb-8">
              <span className="text-xl font-extrabold text-primary tracking-tight font-sans">
                Elevate Workforce
              </span>
            </div>

            {/* Profile Welcome widget */}
            <div className="mb-8 bg-white/50 p-4 rounded-xl border border-outline-variant/60">
              <div className="flex items-center gap-3">
                <img 
                  alt="Profile Avatar" 
                  className="w-10 h-10 rounded-full border-2 border-secondary/20 object-cover shrink-0" 
                  src={role === 'JobSeeker' ? seekerProfile.avatar : 'https://lh3.googleusercontent.com/aida-public/AB6AXuBnNiLwkoDRcrsrVHSrLHUd9RvNfs07odAtkiEroW5O7tVfrDhOwv8nByki9GZFjiMFnfI3LbwQOaasq6NzXKXL9OkXPMS6-sE_NNaeh-8JmpP0c-4TRhWJ6qoVwqhmM2fl1jpuAryycKLeKJ2fnYifFmvqa2AneT1UN01YzO3-wPPotv5igdGaBo5Mt_YmIwLEw0jPviR5uHXuLl9wOztIgDmkV5QjAVNNtPcdljGi_aiTohq5AThPErjpBoyFg8O9kMa5U8kn4hCF'}
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0">
                  <p className="text-xs text-on-surface-variant font-medium">Welcome back,</p>
                  <p className="text-sm font-bold text-primary truncate">
                    {role === 'JobSeeker' ? seekerProfile.name : currentUser?.name || 'Employer'}
                  </p>
                </div>
              </div>
            </div>

            {/* Navigation links targeting respective roles */}
            <nav className="space-y-1.5 flex-1">
              {role === 'JobSeeker' ? (
                <>
                  <button 
                    onClick={() => setSeekerActiveTab('dashboard')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-xs font-bold transition ${
                      seekerActiveTab === 'dashboard' 
                        ? 'bg-secondary text-white font-sans' 
                        : 'text-on-surface-variant hover:bg-slate-100 hover:text-primary'
                    }`}
                  >
                    <Briefcase className="w-4 h-4 shrink-0" />
                    <span>Dashboard</span>
                  </button>
                  <button 
                    onClick={() => setSeekerActiveTab('applications')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-xs font-bold transition ${
                      seekerActiveTab === 'applications' 
                        ? 'bg-secondary text-white' 
                        : 'text-on-surface-variant hover:bg-slate-100 hover:text-primary'
                    }`}
                  >
                    <Settings className="w-4 h-4 shrink-0" />
                    <span>My Applications</span>
                  </button>
                  <button 
                    onClick={() => setSeekerActiveTab('profile')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-xs font-bold transition ${
                      seekerActiveTab === 'profile' 
                        ? 'bg-secondary text-white' 
                        : 'text-on-surface-variant hover:bg-slate-100 hover:text-primary'
                    }`}
                  >
                    <User className="w-4 h-4 shrink-0" />
                    <span>My Profile</span>
                  </button>
                  <button 
                    onClick={() => {
                      setRole('Public');
                      setPublicView('find-jobs');
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:bg-slate-100 hover:text-primary rounded-xl text-xs font-bold text-left transition"
                  >
                    <Globe className="w-4 h-4 shrink-0" />
                    <span>Find Vacancies</span>
                  </button>
                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl text-xs font-bold text-left transition mt-4"
                  >
                    <X className="w-4 h-4 shrink-0 text-red-505" />
                    <span>Log Out Session</span>
                  </button>
                </>
              ) : (
                <>
                  <button 
                    onClick={() => setEmployerActiveTab('dashboard')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-xs font-bold transition ${
                      employerActiveTab === 'dashboard'
                        ? 'bg-secondary text-white' 
                        : 'text-on-surface-variant hover:bg-slate-100 hover:text-primary'
                    }`}
                  >
                    <Briefcase className="w-4 h-4 shrink-0" />
                    <span>Active Listings</span>
                  </button>
                  <button 
                    onClick={() => setEmployerActiveTab('applicants')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-xs font-bold transition ${
                      employerActiveTab === 'applicants'
                        ? 'bg-secondary text-white' 
                        : 'text-on-surface-variant hover:bg-slate-100 hover:text-primary'
                    }`}
                  >
                    <User className="w-4 h-4 shrink-0" />
                    <span>All Candidates</span>
                  </button>
                  <button 
                    onClick={() => {
                      setRole('Public');
                      setPublicView('find-jobs');
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:bg-slate-100 hover:text-primary rounded-xl text-xs font-bold text-left transition"
                  >
                    <Globe className="w-4 h-4 shrink-0" />
                    <span>Public Finder view</span>
                  </button>
                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl text-xs font-bold text-left transition mt-4"
                  >
                    <X className="w-4 h-4 shrink-0 text-red-505" />
                    <span>Log Out Session</span>
                  </button>
                </>
              )}
            </nav>
          </aside>

          {/* Main Workspace viewport layout */}
          <main className="flex-1 bg-white p-10 min-w-0">
            {role === 'JobSeeker' ? (
              seekerActiveTab === 'dashboard' ? (
                <SeekerDashboard 
                  seekerProfile={seekerProfile}
                  applications={seekerApplications}
                  onNavigateToJobs={handleNavigateToJobs}
                  onSetSeekerProfile={setSeekerProfile}
                  onCancelApplication={handleCancelApplicationInSeeker}
                  onQuickApplyListing={handleQuickApplyListing}
                  jobListings={jobListings}
                  savedJobIds={savedJobIds}
                  onToggleSaveJob={handleToggleSaveJob}
                  onApplyJob={handleApplyToJob}
                />
              ) : seekerActiveTab === 'profile' ? (
                <SeekerProfileEdit 
                  seekerProfile={seekerProfile}
                  onSetSeekerProfile={setSeekerProfile}
                />
              ) : (
                <div className="space-y-6">
                  <div className="border-b border-outline-variant pb-5 text-left">
                    <h2 className="text-2xl font-bold text-primary">Applications Portfolio</h2>
                    <p className="text-xs text-on-surface-variant mt-1">Track and manage every submitted profile below.</p>
                  </div>
                  <div className="bg-white border border-outline-variant rounded-2xl p-6">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-slate-50 border-b border-outline-variant">
                        <tr>
                          <th className="px-6 py-4 text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Company &amp; Position</th>
                          <th className="px-6 py-4 text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Applied On</th>
                          <th className="px-6 py-4 text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Interview Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant">
                        {seekerApplications.map(app => (
                          <tr key={app.id}>
                            <td className="px-6 py-4 font-semibold text-sm">{app.companyName} — {app.jobTitle}</td>
                            <td className="px-6 py-4 text-xs text-on-surface-variant">{app.appliedDate}</td>
                            <td className="px-6 py-4 text-xs">
                              <span className="px-2.5 py-1 bg-secondary-container text-on-secondary-container rounded font-bold uppercase text-[9px] tracking-wider">
                                {app.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )
            ) : (
              employerActiveTab === 'dashboard' ? (
                <EmployerDashboard 
                  employerName={currentUser?.name || 'Employer'}
                  employerJobs={employerJobs}
                  applicants={employerApplicants}
                  onAddJob={handleAddEmployerJob}
                  onUpdateJobStatus={handleUpdateEmployerJobStatus}
                  onDeleteJob={handleDeleteEmployerJob}
                  onUpdateApplicantStatus={handleUpdateApplicantStatus}
                />
              ) : (
                <div className="space-y-6">
                  <div className="border-b border-outline-variant pb-5 text-left">
                    <h2 className="text-2xl font-bold text-primary">All Candidates &amp; Applicants Queue</h2>
                    <p className="text-xs text-on-surface-variant mt-1">Manage, filter, audit and communicate with active talent pools in Nepal.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                    {employerApplicants.map(app => (
                      <div key={app.id} className="bg-white border border-outline-variant p-6 rounded-2xl flex justify-between items-start">
                        <div className="flex gap-4 items-start">
                          <img 
                            src={app.seekerAvatar} 
                            alt={app.seekerName} 
                            className="w-12 h-12 rounded-xl object-contain border"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <h4 className="font-bold text-sm text-primary">{app.seekerName}</h4>
                            <p className="text-xs text-on-surface-variant mb-2">{app.jobTitle}</p>
                            <span className="text-[10px] bg-secondary-container text-on-secondary-container px-2.5 py-1 rounded font-bold uppercase tracking-wider">
                              {app.status}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-lg font-extrabold text-secondary">{app.matchPercentage} score</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            )}
          </main>
        </div>
      )}

      {/* FOOTER */}
      <footer className="mt-auto bg-surface-container-highest border-t border-outline-variant">
        <div className="flex flex-col md:flex-row justify-between items-center px-10 py-12 w-full max-w-7xl mx-auto gap-8">
          <div className="space-y-4 text-center md:text-left">
            <span className="font-sans text-lg font-extrabold text-primary">Elevate Workforce</span>
            <p className="text-xs text-on-surface-variant max-w-xs leading-relaxed">Connecting Nepalese talent to global opportunities with integrity and technology.</p>
          </div>
          <nav className="flex flex-wrap justify-center gap-6 text-xs text-on-surface-variant font-semibold">
            <a className="hover:underline hover:text-primary" href="#">Privacy Policy</a>
            <a className="hover:underline hover:text-primary" href="#">Terms of Service</a>
            <a className="hover:underline hover:text-primary" href="#">Help Center</a>
            <a className="hover:underline hover:text-primary" href="#">Contact</a>
          </nav>
          <div className="flex flex-col items-center md:items-end gap-2.5">
            <div className="flex gap-4">
              <a className="w-9 h-9 rounded-full bg-white border border-outline-variant flex items-center justify-center text-on-surface-variant hover:bg-secondary hover:text-white transition" href="#">
                <Globe className="w-4 h-4" />
              </a>
              <a className="w-9 h-9 rounded-full bg-white border border-outline-variant flex items-center justify-center text-on-surface-variant hover:bg-secondary hover:text-white transition" href="#">
                <Share2 className="w-4 h-4" />
              </a>
            </div>
            <p className="text-xs text-on-surface-variant font-medium">© 2026 Elevate Workforce Solutions. All rights reserved.</p>
          </div>
        </div>
      </footer>

    </div>
  );
}
