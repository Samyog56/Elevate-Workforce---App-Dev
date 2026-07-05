/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Search, 
  MapPin, 
  Building2, 
  ChevronLeft, 
  ChevronRight, 
  X,
  FileCheck,
  CheckCircle2,
  Bookmark
} from 'lucide-react';
import { JobListing, Application, SeekerProfile } from '../types';
import JobDetailModal from './JobDetailModal';

interface FindJobsProps {
  jobListings: JobListing[];
  seekerProfile: SeekerProfile;
  onApplyJob: (job: JobListing, customLetter?: string, resumeFileName?: string) => Promise<void> | void;
  appliedJobIds: string[];
  savedJobIds: string[];
  onToggleSaveJob: (jobId: string) => void;
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  searchLocation: string;
  setSearchLocation: (val: string) => void;
  filterCategory: string;
  setFilterCategory: (val: string) => void;
  filterExperience: string;
  setFilterExperience: (val: string) => void;
}

export default function FindJobs({
  jobListings,
  seekerProfile,
  onApplyJob,
  appliedJobIds,
  savedJobIds,
  onToggleSaveJob,
  searchTerm,
  setSearchTerm,
  searchLocation,
  setSearchLocation,
  filterCategory,
  setFilterCategory,
  filterExperience,
  setFilterExperience,
}: FindJobsProps) {
  // Local state for interactive filters
  const [filterTypes, setFilterTypes] = React.useState<string[]>([
    'Full-time', 'Part-time', 'Contract', 'Remote'
  ]);
  const [selectedJobForDetail, setSelectedJobForDetail] = React.useState<JobListing | null>(null);

  // Filter logic
  const handleTypeChange = (type: string) => {
    if (filterTypes.includes(type)) {
      setFilterTypes(filterTypes.filter(t => t !== type));
    } else {
      setFilterTypes([...filterTypes, type]);
    }
  };

  const handleClearAll = () => {
    setSearchTerm('');
    setSearchLocation('');
    setFilterCategory('All Categories');
    setFilterExperience('Mid Level');
    setFilterTypes(['Full-time', 'Part-time', 'Contract', 'Remote']);
  };

  const filteredJobs = jobListings.filter(job => {
    // Search Title/Company/Description
    const matchesSearch = searchTerm 
      ? (job.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
         job.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
         job.description.toLowerCase().includes(searchTerm.toLowerCase()))
      : true;

    // Search Location
    const matchesLocation = searchLocation
      ? job.location.toLowerCase().includes(searchLocation.toLowerCase())
      : true;

    // Filter Type
    const matchesType = filterTypes.includes(job.jobType);

    // Filter Category
    const matchesCategory = filterCategory === 'All Categories'
      ? true
      : job.category === filterCategory;

    // Filter Experience Range
    const matchesExperience = job.experienceLevel === filterExperience;

    // We also only show Active jobs
    const isJobActive = job.status === 'Active';

    return matchesSearch && matchesLocation && matchesType && matchesCategory && matchesExperience && isJobActive;
  });



  return (
    <div className="max-w-7xl mx-auto px-10 py-12 text-left">
      {/* Header Card with Accent */}
      <header className="mb-12 relative overflow-hidden p-8 rounded-2xl bg-surface-container-low border border-outline-variant">
        <div className="absolute top-0 right-0 w-64 h-64 opacity-10 pointer-events-none dhaka-pattern transform rotate-12 -translate-y-12 translate-x-12"></div>
        <div className="relative z-10">
          <h1 className="text-3xl font-bold tracking-tight text-primary mb-2">Explore Opportunities in Nepal</h1>
          <p className="text-on-surface-variant text-base leading-relaxed">Connecting top talent with industry leaders in Kathmandu and beyond.</p>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full lg:w-68 shrink-0 space-y-8">
          <div className="bg-white p-6 rounded-2xl border border-outline-variant shadow-sm text-left">
            <h3 className="text-lg font-bold text-primary mb-6">Filters</h3>
            
            <div className="space-y-6">
              {/* Job Type */}
              <div>
                <span className="block text-xs font-semibold uppercase text-on-surface-variant tracking-wider mb-3">Job Type</span>
                <div className="space-y-2">
                  {['Full-time', 'Part-time', 'Contract', 'Remote'].map(type => (
                    <label key={type} className="flex items-center gap-3 cursor-pointer group">
                      <input 
                        type="checkbox"
                        checked={filterTypes.includes(type)}
                        onChange={() => handleTypeChange(type)}
                        className="rounded text-secondary focus:ring-secondary border-outline"
                      />
                      <span className="text-on-surface text-sm group-hover:text-secondary font-sans transition">
                        {type}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Category */}
              <div>
                <span className="block text-xs font-semibold uppercase text-on-surface-variant tracking-wider mb-3">Category</span>
                <select 
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-secondary focus:border-secondary outline-none transition"
                >
                  <option value="All Categories">All Categories</option>
                  <option value="Software Engineering">Software Engineering</option>
                  <option value="Data Science">Data Science</option>
                  <option value="Product Management">Product Management</option>
                  <option value="Digital Marketing">Digital Marketing</option>
                </select>
              </div>

              {/* Experience Level */}
              <div>
                <span className="block text-xs font-semibold uppercase text-on-surface-variant tracking-wider mb-3">Experience</span>
                <div className="space-y-2">
                  {['Entry Level', 'Mid Level', 'Senior Level'].map(exp => (
                    <label key={exp} className="flex items-center gap-3 cursor-pointer group">
                      <input 
                        type="radio"
                        name="experienceFilter"
                        checked={filterExperience === exp}
                        onChange={() => setFilterExperience(exp)}
                        className="text-secondary focus:ring-secondary border-outline"
                      />
                      <span className="text-on-surface text-sm group-hover:text-secondary font-sans transition">
                        {exp}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <button 
              onClick={handleClearAll}
              className="w-full mt-8 text-on-surface font-semibold text-xs py-3 border border-outline-variant rounded-xl hover:bg-surface-container-high transition"
            >
              Clear All Filters
            </button>
          </div>
        </aside>

        {/* Main List Area */}
        <div className="flex-1 space-y-6">
          {/* Search Inputs */}
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-secondary w-5 h-5 transition-colors" />
            <input 
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white border border-outline-variant rounded-2xl shadow-sm focus:ring-2 focus:ring-secondary focus:border-secondary outline-none transition font-sans text-sm"
              placeholder="Search by job title, keywords, or company..."
            />
          </div>

          {/* Job Cards */}
          <div className="space-y-4">
            {filteredJobs.length === 0 ? (
              <div className="bg-white border border-outline-variant rounded-2xl p-12 text-center space-y-3">
                <p className="text-on-surface-variant text-sm font-sans">No job vacancies match your selected filtering rules.</p>
                <button 
                  onClick={handleClearAll}
                  className="text-secondary hover:underline font-semibold text-xs"
                >
                  Reset all filters
                </button>
              </div>
            ) : (
              filteredJobs.map(job => {
                const isApplied = appliedJobIds.includes(job.id);
                const isSaved = savedJobIds.includes(job.id);
                
                return (
                  <article 
                    key={job.id} 
                    onClick={() => setSelectedJobForDetail(job)}
                    className="bg-white border border-outline-variant rounded-2xl p-6 hover:shadow-lg hover:border-secondary/50 cursor-pointer transition-all duration-300 group text-left"
                  >
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div className="flex gap-4 items-center">
                        <div className="w-12 h-12 rounded-xl bg-surface-container-low overflow-hidden shrink-0 border border-outline-variant flex items-center justify-center p-2">
                          <img 
                            alt={`${job.companyName} Logo`} 
                            className="w-full h-full object-contain" 
                            src={job.companyLogo}
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div>
                          <h2 className="text-lg font-bold text-primary group-hover:text-secondary transition-colors font-sans font-sans">
                            {job.title}
                          </h2>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-on-surface-variant text-xs">
                            <span className="flex items-center gap-1">
                              <Building2 className="w-4 h-4" /> {job.companyName}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" /> {job.location}
                            </span>
                            <span className="bg-slate-100 px-1.5 py-0.5 rounded text-on-surface-variant font-mono">
                              {job.jobType}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3 w-full md:w-auto shrink-0 justify-end">
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={(e) => { e.stopPropagation(); onToggleSaveJob(job.id); }}
                            className={`p-2 rounded-lg border border-outline-variant transition ${
                              isSaved ? 'bg-secondary-container border-secondary text-on-secondary-container' : 'hover:bg-slate-50 text-outline'
                            }`}
                            title="Save Job"
                          >
                            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-secondary' : ''}`} />
                          </button>
                          <span className="bg-secondary-container text-on-secondary-container px-3.5 py-1.5 rounded-full text-xs font-semibold">
                            {job.salary}
                          </span>
                        </div>
                        {isApplied ? (
                          <button 
                            disabled
                            onClick={(e) => e.stopPropagation()}
                            className="bg-surface-container text-outline px-8 py-2.5 rounded-xl font-semibold text-xs flex items-center gap-1 w-full md:w-auto"
                          >
                            <CheckCircle2 className="w-4 h-4 text-secondary" /> Applied
                          </button>
                        ) : (
                          <button 
                            onClick={(e) => { e.stopPropagation(); setSelectedJobForDetail(job); }}
                            className="bg-secondary hover:brightness-110 text-on-secondary px-8 py-2.5 rounded-xl font-semibold text-xs active:scale-95 transition w-full md:w-auto"
                          >
                            Apply Now
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          {/* Simple Pagination */}
          {filteredJobs.length > 0 && (
            <nav className="flex justify-center items-center gap-2 pt-12">
              <button disabled className="p-2.5 rounded-xl hover:bg-surface-container-high transition text-outline disabled:opacity-30">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button className="w-10 h-10 rounded-xl bg-secondary text-on-secondary font-semibold text-xs transition">1</button>
              <button className="w-10 h-10 rounded-xl hover:bg-surface-container-high text-on-surface-variant font-semibold text-xs transition">2</button>
              <span className="px-2 text-on-surface-variant">...</span>
              <button className="w-10 h-10 rounded-xl hover:bg-surface-container-high text-on-surface-variant font-semibold text-xs transition">8</button>
              <button className="p-2.5 rounded-xl hover:bg-surface-container-high transition text-on-surface-variant">
                <ChevronRight className="w-4 h-4" />
              </button>
            </nav>
          )}
        </div>
      </div>

      {/* Dynamic Clicked Job Detail Modal */}
      {selectedJobForDetail && (
        <JobDetailModal
          job={selectedJobForDetail}
          isOpen={true}
          onClose={() => setSelectedJobForDetail(null)}
          role={seekerProfile && seekerProfile.email ? 'JobSeeker' : 'Public'}
          seekerProfile={seekerProfile && seekerProfile.email ? seekerProfile : null}
          onApplyJob={onApplyJob}
          appliedJobIds={appliedJobIds}
          savedJobIds={savedJobIds}
          onToggleSaveJob={onToggleSaveJob}
        />
      )}
    </div>
  );
}
