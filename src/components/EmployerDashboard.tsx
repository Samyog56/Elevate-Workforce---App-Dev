/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Rocket, 
  Users, 
  CheckCircle, 
  TrendingUp, 
  Clock, 
  Plus, 
  Edit, 
  Trash2, 
  School, 
  Search, 
  X,
  PlusCircle,
  Briefcase,
  Layers,
  Sparkles,
  MapPin,
  ChevronRight,
  Info,
  FileCheck
} from 'lucide-react';
import { JobListing, Application } from '../types';

interface EmployerDashboardProps {
  employerName: string;
  employerJobs: JobListing[];
  applicants: Application[];
  onAddJob: (job: Omit<JobListing, 'id' | 'postedAt' | 'candidatesCount'>) => void;
  onUpdateJobStatus: (id: string, status: 'Active' | 'Paused') => void;
  onDeleteJob: (id: string) => void;
  onUpdateApplicantStatus: (appId: string, status: Application['status']) => void;
}

export default function EmployerDashboard({
  employerName,
  employerJobs,
  applicants,
  onAddJob,
  onUpdateJobStatus,
  onDeleteJob,
  onUpdateApplicantStatus
}: EmployerDashboardProps) {

  // Modal triggers
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  
  // New Job fields state
  const [newTitle, setNewTitle] = React.useState('');
  const [newCategory, setNewCategory] = React.useState('Software Engineering');
  const [newLocation, setNewLocation] = React.useState('Kathmandu, Nepal');
  const [newType, setNewType] = React.useState<'Full-time' | 'Part-time' | 'Contract' | 'Remote'>('Full-time');
  const [newSalary, setNewSalary] = React.useState('NPR 120k - 180k / month');
  const [newExp, setNewExp] = React.useState<'Entry Level' | 'Mid Level' | 'Senior Level'>('Mid Level');
  const [newDescription, setNewDescription] = React.useState('');

  const [selectedApplicant, setSelectedApplicant] = React.useState<Application | null>(null);
  const [previewResumeUrl, setPreviewResumeUrl] = React.useState<string | null>(null);

  const handleSubmitNewJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onAddJob({
      title: newTitle,
      category: newCategory,
      location: newLocation,
      jobType: newType,
      salary: newSalary,
      experienceLevel: newExp,
      description: newDescription || 'No description provided yet.',
      status: 'Active',
      companyName: employerName,
      companyLogo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBnNiLwkoDRcrsrVHSrLHUd9RvNfs07odAtkiEroW5O7tVfrDhOwv8nByki9GZFjiMFnfI3LbwQOaasq6NzXKXL9OkXPMS6-sE_NNaeh-8JmpP0c-4TRhWJ6qoVwqhmM2fl1jpuAryycKLeKJ2fnYifFmvqa2AneT1UN01YzO3-wPPotv5igdGaBo5Mt_YmIwLEw0jPviR5uHXuLl9wOztIgDmkV5QjAVNNtPcdljGi_aiTohq5AThPErjpBoyFg8O9kMa5U8kn4hCF',
    });

    // Reset fields & Close
    setNewTitle('');
    setNewDescription('');
    setIsFormOpen(false);
  };

  return (
    <div className="space-y-8 text-left">
      {/* Top Welcome Title */}
      <div className="flex justify-between items-center bg-white border-b border-outline-variant px-10 py-8 -mx-10 -mt-8 relative overflow-hidden">
        <div>
          <h1 className="text-3xl font-bold text-primary">{employerName}</h1>
          <p className="text-xs text-on-surface-variant font-medium mt-1">Employer Dashboard • Kathmandu, Nepal</p>
        </div>
        <button 
          onClick={() => setIsFormOpen(true)}
          className="bg-secondary text-white px-6 py-3 rounded-xl text-xs font-bold font-sans flex items-center gap-2 hover:brightness-110 active:scale-95 transition shadow-lg"
        >
          <Plus className="w-4 h-4 shrink-0" /> Post a Job
        </button>
      </div>

      {/* Stats Bento Grid elements */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Active Jobs Stats */}
        <div className="bg-white border border-outline-variant p-6 rounded-2xl flex flex-col justify-between dhaka-pattern shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Active Jobs</span>
            <Rocket className="w-5 h-5 text-secondary shrink-0" />
          </div>
          <p className="text-4xl font-extrabold text-primary">{employerJobs.filter(j => j.status === 'Active').length}</p>
          <p className="text-xs text-secondary font-semibold mt-2.5 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> +2 from last month
          </p>
        </div>

        {/* New Applications Stats */}
        <div className="bg-white border border-outline-variant p-6 rounded-2xl flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">New Applications</span>
            <Users className="w-5 h-5 text-on-primary-container shrink-0" />
          </div>
          <p className="text-4xl font-extrabold text-primary">{applicants.length}</p>
          <p className="text-xs text-on-primary-container font-semibold mt-2.5 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {applicants.filter(a => a.status === 'New').length} pending review
          </p>
        </div>

        {/* Successful hires Stats */}
        <div className="bg-white border border-outline-variant p-6 rounded-2xl flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Hires</span>
            <CheckCircle className="w-5 h-5 text-secondary shrink-0" />
          </div>
          <p className="text-4xl font-extrabold text-primary">28</p>
          <p className="text-xs text-on-surface-variant font-medium mt-2.5">
            Total successful placements
          </p>
        </div>
      </div>

      {/* Main split grid: Active posts & applicants sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left main: Active vacancies Table */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-primary">Active Job Posts</h2>
            <span className="text-xs text-on-surface-variant font-medium">All listed job parameters below</span>
          </div>

          <div className="bg-white border border-outline-variant rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 border-b border-outline-variant">
                  <tr>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Job Title</th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Candidates</th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Status</th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-on-surface-variant text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {employerJobs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-sm text-on-surface-variant">
                        No jobs posted yet. Click "Post a Job" to list your first vacancy!
                      </td>
                    </tr>
                  ) : (
                    employerJobs.map((job) => {
                      // Determine overlapping applicant faces
                      const jobCandidates = applicants.filter(a => a.jobTitle === job.title);

                      return (
                        <tr key={job.id} className="hover:bg-slate-50 transition-colors group">
                          <td className="px-6 py-5">
                            <p className="font-semibold text-sm text-on-surface leading-tight">{job.title}</p>
                            <p className="text-[10px] text-on-surface-variant font-medium mt-1 uppercase tracking-wider">Posted {job.postedAt}</p>
                          </td>
                          <td className="px-6 py-5">
                            <div className="flex -space-x-2 items-center">
                              {jobCandidates.slice(0, 2).map((cand) => (
                                <img 
                                  key={cand.id}
                                  className="w-8 h-8 rounded-full border-2 border-white object-cover" 
                                  src={cand.seekerAvatar} 
                                  alt={cand.seekerName}
                                  referrerPolicy="no-referrer"
                                />
                              ))}
                              <div className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container text-[10px] flex items-center justify-center font-bold border-2 border-white">
                                +{job.candidatesCount + jobCandidates.length}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-5">
                            <button 
                              onClick={() => onUpdateJobStatus(job.id, job.status === 'Active' ? 'Paused' : 'Active')}
                              className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase cursor-pointer hover:opacity-80 transition ${
                                job.status === 'Active' 
                                  ? 'bg-secondary-container text-on-secondary-container' 
                                  : 'bg-slate-100 text-outline'
                              }`}
                              title="Toggled active/paused status"
                            >
                              {job.status}
                            </button>
                          </td>
                          <td className="px-6 py-5 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button 
                                onClick={() => onUpdateJobStatus(job.id, job.status === 'Active' ? 'Paused' : 'Active')}
                                className="p-1.5 text-on-surface-variant hover:text-primary transition rounded-lg hover:bg-slate-100"
                                title="Change vacancy status"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button 
                                onClick={() => onDeleteJob(job.id)}
                                className="p-1.5 text-on-surface-variant hover:text-error transition rounded-lg hover:bg-slate-100"
                                title="Archive / Delete vacancy"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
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

        {/* Right sidebar: Candidates queue */}
        <div className="lg:col-span-4 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-primary">New Applicants</h2>
          </div>

          <div className="space-y-4">
            {applicants.map((app) => (
              <div 
                key={app.id} 
                onClick={() => setSelectedApplicant(app)}
                className="bg-white border border-outline-variant p-4 rounded-xl hover:border-secondary shadow-sm hover:shadow-md transition-all group cursor-pointer text-left"
              >
                <div className="flex items-start gap-4">
                  <img 
                    className="w-12 h-12 rounded-lg object-cover" 
                    src={app.seekerAvatar} 
                    alt={app.seekerName}
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <h4 className="font-bold text-sm text-on-surface truncate group-hover:text-secondary transition">{app.seekerName}</h4>
                      {(() => {
                        let badgeStyle = 'bg-slate-200 text-slate-800'; // Default
                        if (app.status === 'New') badgeStyle = 'bg-secondary-container text-on-secondary-container';
                        if (app.status === 'Reviewing') badgeStyle = 'bg-primary-fixed text-on-primary-fixed';
                        if (app.status === 'Interviewing') badgeStyle = 'bg-secondary-container text-on-secondary-container';
                        if (app.status === 'Shortlisted') badgeStyle = 'bg-secondary-fixed text-on-secondary-fixed';
                        if (app.status === 'Hired') badgeStyle = 'bg-emerald-100 text-emerald-800';
                        if (app.status === 'Rejected') badgeStyle = 'bg-error-container text-on-error-container';
                        return <span className={`px-2 py-0.5 text-[9px] font-bold rounded uppercase ${badgeStyle}`}>{app.status}</span>;
                      })()}
                    </div>
                    <p className="text-xs text-on-surface-variant mb-3 font-medium">{app.jobTitle}</p>
                    
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] px-2 py-1 bg-slate-50 border border-outline-variant/40 rounded-md text-on-surface-variant flex items-center gap-1 font-semibold">
                        <Users className="w-3 h-3 text-secondary" />
                        {app.seekerEducation || app.seekerExperience || 'Candidate'}
                      </span>
                      <span className="text-[10px] px-2 py-1 bg-slate-50 border border-outline-variant/40 rounded-md text-on-surface-variant flex items-center gap-1 font-semibold">
                        <Sparkles className="w-3 h-3 text-secondary fill-secondary" />
                        {app.matchPercentage} Match
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button 
            onClick={() => alert("All applicant records are kept perfectly updated within your interactive memory database.")}
            className="w-full py-3.5 border-2 border-dashed border-outline-variant hover:border-secondary text-on-surface-variant hover:text-secondary font-semibold text-xs rounded-xl hover:bg-slate-50 transition"
          >
            Manage all candidates
          </button>
        </div>

      </div>

      {/* Post a Job dynamic Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-primary/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl border border-outline-variant overflow-hidden text-left font-sans">
            <div className="p-6 border-b border-outline-variant flex justify-between items-center bg-primary text-white">
              <div>
                <h3 className="text-lg font-bold">Post a Job Vacancy</h3>
                <p className="text-xs text-primary-fixed opacity-90 mt-0.5">Define job requirements to attract Nepal's top professional candidates.</p>
              </div>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 text-white"
              >
                <X className="w-5 h-5 animate-spin-once" />
              </button>
            </div>

            <form onSubmit={handleSubmitNewJob} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Job Title</label>
                  <input 
                    type="text" 
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full bg-slate-50 border border-outline-variant rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-secondary outline-none"
                    placeholder="e.g. Senior Frontend Engineer"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Category</label>
                  <select 
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-outline-target rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-secondary outline-none"
                  >
                    <option value="Software Engineering">Software Engineering</option>
                    <option value="Data Science">Data Science</option>
                    <option value="Product Management">Product Management</option>
                    <option value="Digital Marketing">Digital Marketing</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Location</label>
                  <input 
                    type="text" 
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full bg-slate-50 border border-outline-variant rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-secondary outline-none"
                    placeholder="e.g. Kathmandu, Remote"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Job Type</label>
                  <select 
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full bg-slate-50 border border-outline-variant rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-secondary outline-none"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Remote">Remote</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Salary Range</label>
                  <input 
                    type="text" 
                    value={newSalary}
                    onChange={(e) => setNewSalary(e.target.value)}
                    className="w-full bg-slate-50 border border-outline-variant rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-secondary outline-none"
                    placeholder="e.g. NPR 120k - 180k / month"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Experience Level Required</label>
                  <select 
                    value={newExp}
                    onChange={(e) => setNewExp(e.target.value as any)}
                    className="w-full bg-slate-50 border border-outline-variant rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-secondary outline-none"
                  >
                    <option value="Entry Level">Entry Level</option>
                    <option value="Mid Level">Mid Level</option>
                    <option value="Senior Level">Senior Level</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Job Description</label>
                <textarea 
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  rows={4}
                  className="w-full bg-slate-50 border border-outline-variant rounded-xl p-3 text-xs focus:ring-2 focus:ring-secondary outline-none resize-none"
                  placeholder="Provide precise details about requirements, roles and key projects..."
                />
              </div>

              <div className="flex gap-3 justify-end pt-3">
                <button 
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-6 py-2.5 border border-outline-variant rounded-xl text-xs font-semibold hover:bg-slate-100 transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2.5 bg-secondary text-white rounded-xl text-xs font-bold hover:brightness-110 active:scale-95 transition"
                >
                  Post Vacancy Live
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Applicant inspection detail dialog panel */}
      {selectedApplicant && (
        <div className="fixed inset-0 bg-primary/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-outline-variant overflow-hidden text-left font-sans">
            <div className="p-6 border-b border-outline-variant flex justify-between items-center bg-slate-50">
              <div>
                <h3 className="text-base font-bold text-primary">Candidate Dossier <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded ml-2">{selectedApplicant.status}</span></h3>
                <p className="text-xs text-on-surface-variant mt-0.5">Applied to {selectedApplicant.jobTitle}</p>
              </div>
              <button 
                onClick={() => setSelectedApplicant(null)}
                className="p-1 rounded-lg hover:bg-slate-200 text-outline leading-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex items-center gap-4">
                <img 
                  src={selectedApplicant.seekerAvatar} 
                  alt={selectedApplicant.seekerName} 
                  className="w-16 h-16 rounded-xl object-cover border border-outline-variant"
                />
                <div>
                  <h4 className="text-lg font-bold text-primary">{selectedApplicant.seekerName}</h4>
                  <p className="text-sm font-semibold text-secondary">{selectedApplicant.seekerEmail}</p>
                  <p className="text-xs text-on-surface-variant mt-1">Credentials: {selectedApplicant.seekerEducation || selectedApplicant.seekerExperience || 'KU \'22, Nepal'}</p>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-outline-variant/50">
                <p className="text-xs font-bold uppercase text-on-surface-variant tracking-widest">Job Match Audit Rating</p>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-secondary fill-secondary" />
                  <span className="text-lg font-extrabold text-primary">{selectedApplicant.matchPercentage} score</span>
                  <span className="text-[10px] bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded uppercase font-bold">Excellent match</span>
                </div>
              </div>

              <div className="p-4 border border-outline-variant rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileCheck className="w-5 h-5 text-secondary" />
                  <div>
                    <h5 className="text-xs font-semibold">Candidate CV</h5>
                    <p className="text-[10px] text-on-surface-variant truncate w-40">
                      {selectedApplicant.uploadedResume ? selectedApplicant.uploadedResume : 'Resume Not Uploaded'}
                    </p>
                  </div>
                </div>
                {selectedApplicant.uploadedResume ? (
                  <div className="flex gap-4">
                    <a href={`/api/documents/${selectedApplicant.uploadedResume}`} target="_blank" rel="noreferrer" className="text-xs text-secondary font-bold hover:underline">View in Tab</a>
                    <button onClick={() => setPreviewResumeUrl(`/api/documents/${selectedApplicant.uploadedResume}`)} className="text-xs text-secondary font-bold hover:underline">Preview</button>
                  </div>
                ) : (
                  <span className="text-[10px] text-outline italic">Unavailable</span>
                )}
              </div>

              {previewResumeUrl && (
                <div className="fixed inset-0 z-[60] bg-black/50 p-4 md:p-10 flex items-center justify-center">
                  <div className="bg-white w-full h-full rounded-2xl overflow-hidden flex flex-col shadow-2xl">
                    <div className="p-4 bg-slate-100 flex justify-between items-center border-b border-outline-variant">
                      <span className="font-bold text-sm">Resume Preview</span>
                      <button onClick={() => setPreviewResumeUrl(null)} className="px-3 py-1 bg-white border border-outline-variant rounded-lg text-xs font-semibold hover:bg-slate-50 transition">Close</button>
                    </div>
                    <iframe src={previewResumeUrl} className="w-full flex-grow" title="Resume Preview" />
                  </div>
                </div>
              )}

              <div>
                <span className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">Update Application Status</span>
                <div className="flex flex-wrap gap-2">
                  {['New', 'Reviewing', 'Interviewing', 'Shortlisted', 'Hired', 'Rejected'].map((statusOption) => (
                    <button
                      key={statusOption}
                      onClick={() => {
                        onUpdateApplicantStatus(selectedApplicant.id, statusOption as any);
                        setSelectedApplicant(prev => prev ? { ...prev, status: statusOption as any } : null);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                        selectedApplicant.status === statusOption 
                          ? 'bg-secondary text-white' 
                          : 'bg-slate-50 border border-outline-variant text-on-surface hover:bg-slate-100'
                      }`}
                    >
                      {statusOption}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-outline-variant flex gap-2">
                <button 
                  onClick={() => setSelectedApplicant(null)}
                  className="w-full py-2.5 bg-primary text-white font-bold text-xs rounded-xl hover:bg-primary-container"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
