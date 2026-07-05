/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  X, 
  Building2, 
  MapPin, 
  Briefcase, 
  Calendar, 
  DollarSign, 
  Upload, 
  FileCheck, 
  AlertCircle, 
  CheckCircle2,
  Bookmark,
  Users,
  ExternalLink,
  Loader2,
  FileText,
  UserCheck
} from 'lucide-react';
import { JobListing, SeekerProfile, Role } from '../types';
import { isProfileComplete } from '../utils';

interface JobDetailModalProps {
  job: JobListing;
  isOpen: boolean;
  onClose: () => void;
  role: Role;
  seekerProfile: SeekerProfile | null;
  onApplyJob: (job: JobListing, customLetter?: string, resumeFileName?: string) => Promise<void> | void;
  appliedJobIds: string[];
  savedJobIds: string[];
  onToggleSaveJob: (jobId: string) => void;
  onNavigateToTab?: (tab: 'dashboard' | 'applications' | 'profile') => void;
  onPromptLogin?: () => void;
}

export default function JobDetailModal({
  job,
  isOpen,
  onClose,
  role,
  seekerProfile,
  onApplyJob,
  appliedJobIds,
  savedJobIds,
  onToggleSaveJob,
  onNavigateToTab,
  onPromptLogin
}: JobDetailModalProps) {
  const [activeStep, setActiveStep] = React.useState<'view' | 'apply' | 'success'>('view');
  
  // Custom CV/Resume uploading States
  const [cvFile, setCvFile] = React.useState<File | null>(null);
  const [cvFileName, setCvFileName] = React.useState<string>('');
  const [isUploading, setIsUploading] = React.useState<boolean>(false);
  const [uploadPercent, setUploadPercent] = React.useState<number>(0);
  const [isSuccessUpload, setIsSuccessUpload] = React.useState<boolean>(false);
  const [coverLetter, setCoverLetter] = React.useState<string>('');
  const [isSubmittingApp, setIsSubmittingApp] = React.useState<boolean>(false);

  // Drag and drop trigger states
  const [dragActive, setDragActive] = React.useState<boolean>(false);

  React.useEffect(() => {
    if (isOpen) {
      setActiveStep('view');
      setCvFile(null);
      setCvFileName('');
      setIsUploading(false);
      setUploadPercent(0);
      setIsSuccessUpload(false);
      setCoverLetter('');
      setIsSubmittingApp(false);
    }
  }, [isOpen, job]);

  if (!isOpen) return null;

  const isApplied = appliedJobIds.includes(job.id);
  const isSaved = savedJobIds.includes(job.id);

  // Validate profile completion
  const profileStatus = seekerProfile ? isProfileComplete(seekerProfile) : { complete: false, missing: ['Not Logged In'], percentage: 0 };

  const handleApplyClick = () => {
    if (role !== 'JobSeeker') {
      if (onPromptLogin) {
        onPromptLogin();
      } else {
        alert('Please log in as a Job Seeker to apply for this position.');
      }
      return;
    }
    
    // Check if profile is complete
    if (!profileStatus.complete) {
      // Stay on view but let the state handle showing the profile warning screen
      setActiveStep('apply'); // Navigate to the apply flow, which will display the warning sheet
      return;
    }

    setActiveStep('apply');
    setCoverLetter(`Dear Hiring Manager at ${job.companyName},\n\nI am writing to express my enthusiastic interest in the ${job.title} position in ${job.location}. Based on my professional training & background: "${seekerProfile?.education}" paired with my tier of experience as "${seekerProfile?.experience}", I believe I am well-suited for your dynamic tech workflow.\n\nPlease find my updated CV attached specifically for this vacancy. Looking forward to discussing this opportunity further!`);
  };

  // Simulate CV Resume Uploading
  const processCVUpload = (fileName: string) => {
    setIsUploading(true);
    setUploadPercent(10);
    setIsSuccessUpload(false);

    // Simulate progress
    const interval = setInterval(() => {
      setUploadPercent(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          setIsSuccessUpload(true);
          setCvFileName(fileName);
          return 100;
        }
        return prev + 30;
      });
    }, 150);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setCvFile(file);
      processCVUpload(file.name);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setCvFile(file);
      processCVUpload(file.name);
    }
  };

  const handleApplySubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cvFile) {
      alert('Please select a CV/Resume file to upload.');
      return;
    }

    setIsSubmittingApp(true);
    try {
      // 1. Upload the file
      const formData = new FormData();
      formData.append('resume', cvFile);
      
      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      if (!uploadRes.ok) {
        throw new Error('Failed to upload CV');
      }

      const uploadData = await uploadRes.json();
      const uploadedFilename = uploadData.filename;
      console.log(`[JobDetailModal] Uploaded filename: ${uploadedFilename}`);

      // 2. Submit application with the filename
      await onApplyJob(job, coverLetter, uploadedFilename); // Use returned filename
      setActiveStep('success');
    } catch (err) {
      console.error(err);
      alert('Application error, please try again.');
    } finally {
      setIsSubmittingApp(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 transition-all duration-300">
      <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl border border-outline-variant overflow-hidden flex flex-col max-h-[90vh] text-left animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header banner */}
        <header className="bg-primary px-6 py-5 text-white shrink-0 relative">
          <div className="absolute top-0 right-0 w-32 h-32 opacity-10 pointer-events-none dhaka-pattern transform rotate-12 -translate-y-6"></div>
          <div className="flex justify-between items-start gap-4">
            <div className="min-w-0">
              <span className="inline-block bg-white/20 px-2.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider mb-2">
                {job.category}
              </span>
              <h2 className="text-xl font-bold font-sans tracking-tight leading-normal truncate">{job.title}</h2>
              <div className="flex items-center gap-2 mt-1 text-sm text-primary-fixed opacity-95">
                <span className="font-semibold">{job.companyName}</span>
                <span>•</span>
                <span className="flex items-center gap-1 font-medium"><MapPin className="w-3.5 h-3.5 shrink-0" /> {job.location}</span>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-white/15 text-white/90 hover:text-white transition cursor-pointer"
              aria-label="Close Job Details"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Modal Main Scroll Port */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeStep === 'view' ? (
            // POSITION SPECS VIEW
            <div className="space-y-6">
              {/* Key Specs Row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 border border-outline-variant/60 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-left">
                  <div className="p-2 bg-secondary/10 rounded-xl text-secondary shrink-0">
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] text-on-surface-variant font-medium">Offered Salary</p>
                    <p className="text-xs font-bold text-primary truncate">{job.salary}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-left">
                  <div className="p-2 bg-secondary/10 rounded-xl text-secondary shrink-0">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] text-on-surface-variant font-medium">Job Type</p>
                    <p className="text-xs font-bold text-primary">{job.jobType}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-left">
                  <div className="p-2 bg-secondary/10 rounded-xl text-secondary shrink-0">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] text-on-surface-variant font-medium">Experience Level</p>
                    <p className="text-xs font-bold text-primary">{job.experienceLevel}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-left">
                  <div className="p-2 bg-secondary/10 rounded-xl text-secondary shrink-0">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] text-on-surface-variant font-medium">Applicants Count</p>
                    <p className="text-xs font-bold text-primary">{job.candidatesCount} active</p>
                  </div>
                </div>
              </div>

              {/* Company Logo Widget */}
              <div className="flex items-center gap-4 border border-outline-variant/60 rounded-2xl p-4">
                {job.companyLogo.length === 1 ? (
                  <div className="w-14 h-14 bg-primary-container text-primary-fixed rounded-2xl flex items-center justify-center font-bold text-xl uppercase shrink-0 border border-outline-variant/80">
                    {job.companyLogo}
                  </div>
                ) : (
                  <div className="w-14 h-14 bg-white rounded-2xl overflow-hidden flex items-center justify-center p-2 shrink-0 border border-outline-variant/80">
                    <img 
                      className="w-full h-full object-contain" 
                      src={job.companyLogo} 
                      alt={job.companyName}
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <h4 className="font-bold text-primary text-sm">Hiring Representative: {job.companyName}</h4>
                  <p className="text-xs text-on-surface-variant mt-0.5">Kathmandu based technology partner. Rapid review and transparent recruitment stages guaranteed.</p>
                </div>
              </div>

              {/* Job Description details */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-primary uppercase tracking-wider">Detailed Description</h3>
                <div className="bg-slate-50/50 rounded-2xl p-5 border border-outline-variant/50 text-xs text-on-surface leading-relaxed whitespace-pre-line font-sans">
                  {job.description}
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="pt-4 border-t border-outline-variant flex justify-between items-center gap-3">
                <button 
                  onClick={() => onToggleSaveJob(job.id)}
                  className={`px-4 py-3 rounded-xl border border-outline-variant flex items-center gap-1.5 text-xs font-semibold cursor-pointer transition ${
                    isSaved ? 'bg-secondary-container border-secondary text-on-secondary-container' : 'bg-white hover:bg-slate-50 text-on-surface-variant'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-secondary text-secondary' : ''}`} />
                  <span>{isSaved ? 'Saved to Profile' : 'Save Position'}</span>
                </button>

                {isApplied ? (
                  <button 
                    disabled 
                    className="flex-1 py-3 bg-slate-100 border border-slate-200 text-outline rounded-xl font-bold text-xs flex items-center justify-center gap-1"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Already Applied
                  </button>
                ) : (
                  <button 
                    onClick={handleApplyClick}
                    className="flex-1 py-3 bg-secondary hover:brightness-110 text-on-secondary hover:text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1 shadow-sm active:scale-98 transition duration-300"
                  >
                    <span>Apply for this Job</span>
                  </button>
                )}
              </div>
            </div>
          ) : activeStep === 'apply' ? (
            // CANDIDATE PROFILE CHECK AND CV UPLOAD FORM
            <div className="space-y-6">
              
              {!profileStatus.complete ? (
                // WARNING SHEET: INCOMPLETE PROFILE GUARDED REQUIREMENT
                <div className="space-y-5 py-4 text-center">
                  <div className="w-16 h-16 rounded-full bg-red-50 text-red-650 mx-auto flex items-center justify-center border border-red-100">
                    <AlertCircle className="w-8 h-8" />
                  </div>
                  <div className="max-w-md mx-auto space-y-2">
                    <h3 className="text-lg font-bold text-primary">Your Seeker Profile is Incomplete!</h3>
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      To ensure recruitment integrity, our corporate partners require a fully completed candidate profile prior to receiving submissions.
                    </p>
                  </div>

                  {/* Red alert box detailing missing slots */}
                  <div className="bg-red-50/50 border border-red-100 rounded-2xl p-5 max-w-md mx-auto text-left space-y-2.5">
                    <p className="text-xs font-bold text-red-650 uppercase tracking-wide">Please complete the following details:</p>
                    <ul className="space-y-1.5 text-xs text-red-600 font-medium">
                      {profileStatus.missing.map((field, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0"></span>
                          <span>{field}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 flex gap-3 max-w-sm mx-auto">
                    <button 
                      onClick={() => setActiveStep('view')}
                      className="flex-1 py-2.5 border border-outline-variant bg-white rounded-xl text-xs font-semibold hover:bg-slate-50 transition"
                    >
                      Back
                    </button>
                    <button 
                      onClick={() => {
                        onClose();
                        if (onNavigateToTab) {
                          onNavigateToTab('profile'); // Switch role viewport to Profile Tab editing!
                        }
                      }}
                      className="flex-1 py-2.5 bg-primary hover:bg-secondary text-white rounded-xl text-xs font-bold shadow-sm transition"
                    >
                      Complete Profile Now
                    </button>
                  </div>
                </div>
              ) : (
                // PROFILE COMPLETED -> RENDER APPLICATION CV FILE UPLOADER
                <form onSubmit={handleApplySubmission} className="space-y-6">
                  <div className="bg-emerald-50/50 border border-emerald-100 p-4 rounded-2xl flex items-center gap-3">
                    <div className="p-2 bg-emerald-100 rounded-xl text-emerald-700 shrink-0">
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-emerald-800">Profile Verification Success!</h4>
                      <p className="text-[11px] text-emerald-650">Your candidate details are verified and completed ({profileStatus.percentage}% strength).</p>
                    </div>
                  </div>

                  {/* MANDATORY CV FILE UPLOAD SECTION */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-primary uppercase tracking-wider">
                      Upload Updated CV / Resume <span className="text-red-500">* REQUIRED</span>
                    </label>
                    <p className="text-[11px] text-on-surface-variant leading-relaxed">
                      Please upload a freshly adjusted CV targeting the <strong>{job.title}</strong> role specifically. Accepted files: PDF, DOCX (Max 5MB).
                    </p>

                    {/* Drag & Drop Area */}
                    <div 
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      className={`relative border-2 border-dashed rounded-2xl p-6 text-center transition flex flex-col items-center justify-center space-y-3 cursor-pointer ${
                        dragActive ? 'border-secondary bg-secondary/5' : 'border-outline-variant hover:border-secondary'
                      } ${isSuccessUpload ? 'bg-emerald-50/30 border-emerald-300' : ''}`}
                    >
                      <input 
                        type="file"
                        id="cv-apply-upload"
                        required
                        className="hidden"
                        accept=".pdf,.docx,.doc"
                        onChange={handleFileChange}
                      />
                      
                      {!isUploading && !isSuccessUpload && (
                        <label htmlFor="cv-apply-upload" className="w-full h-full flex flex-col items-center justify-center cursor-pointer space-y-2">
                          <div className="p-3 bg-slate-100 rounded-2xl text-on-surface-variant">
                            <Upload className="w-6 h-6" />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-secondary text-center hover:underline">Click to browse</span> or drag and drop your file here
                          </div>
                          <span className="text-[10px] text-on-surface-variant font-mono">PDF or Word document format</span>
                        </label>
                      )}

                      {/* Uploading progress tracker */}
                      {isUploading && (
                        <div className="w-full max-w-xs space-y-3 py-4">
                          <Loader2 className="w-6 h-6 mx-auto animate-spin text-secondary" />
                          <div className="space-y-1">
                            <p className="text-xs font-semibold text-primary">Uploading standard cloud payload...</p>
                            <p className="text-[10px] text-on-surface-variant">Synchronizing signature variables...</p>
                          </div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-secondary h-full rounded-full transition-all duration-150" style={{ width: `${uploadPercent}%` }}></div>
                          </div>
                        </div>
                      )}

                      {/* Successful CV upload mockup */}
                      {isSuccessUpload && (
                        <div className="space-y-2 py-2">
                          <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-full w-10 h-10 mx-auto flex items-center justify-center">
                            <FileCheck className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-emerald-800">{cvFileName}</p>
                            <p className="text-[10px] text-emerald-650 font-medium">CV payload attached successfully for application verification.</p>
                          </div>
                          <label htmlFor="cv-apply-upload" className="inline-block text-[10px] text-secondary font-bold hover:underline cursor-pointer">
                            Upload a different file
                          </label>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Cover letter comments block */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-primary uppercase tracking-wider">
                      Add Custom Cover Letter / Notice
                    </label>
                    <textarea
                      rows={4}
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      className="w-full bg-slate-50 border border-outline-variant rounded-2xl p-3 text-xs focus:ring-1 focus:ring-secondary focus:outline-none outline-none resize-none"
                      placeholder="Introduce your skill highlights to recruiters..."
                    />
                  </div>

                  {/* Submission and Control ctas */}
                  <div className="pt-4 border-t border-outline-variant flex gap-3">
                    <button 
                      type="button"
                      onClick={() => setActiveStep('view')}
                      className="flex-1 py-3 border border-outline-variant bg-white rounded-xl text-xs font-semibold hover:bg-slate-50 transition"
                    >
                      Back to specs
                    </button>
                    <button 
                      type="submit"
                      disabled={isSubmittingApp || !isSuccessUpload}
                      className="flex-1 py-3 bg-secondary text-on-secondary font-bold rounded-xl text-xs hover:brightness-110 active:scale-98 transition disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider"
                    >
                      {isSubmittingApp ? 'Submitting Application...' : 'Send Secure Application'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            // SUCCESSFUL CONGRATULATORY SCREEN
            <div className="text-center py-8 space-y-5 animate-in fade-in duration-300">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center border border-emerald-200">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto space-y-2">
                <h3 className="text-xl font-bold text-primary">Application Submitted Successfully!</h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Your custom application with the updated resume <strong>{cvFileName}</strong> has been transferred safely to the recruiter desk at <strong>{job.companyName}</strong>.
                </p>
              </div>

              <div className="bg-slate-50 border border-outline-variant rounded-2xl p-5 text-left max-w-sm mx-auto space-y-1 text-xs">
                <div className="flex justify-between text-on-surface-variant">
                  <span>Hiring Company:</span>
                  <span className="font-bold text-primary">{job.companyName}</span>
                </div>
                <div className="flex justify-between text-on-surface-variant">
                  <span>Applied Role:</span>
                  <span className="font-semibold text-primary">{job.title}</span>
                </div>
                <div className="flex justify-between text-on-surface-variant">
                  <span>Attached CV File:</span>
                  <span className="font-mono text-secondary text-[10px] font-bold">{cvFileName}</span>
                </div>
              </div>

              <div className="pt-4 max-w-xs mx-auto">
                <button 
                  onClick={onClose}
                  className="w-full py-2.5 bg-primary hover:bg-secondary text-white font-bold rounded-xl text-xs transition uppercase tracking-wide"
                >
                  Done &amp; Close View
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
