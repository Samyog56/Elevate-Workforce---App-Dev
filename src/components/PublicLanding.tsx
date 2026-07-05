/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Search, 
  MapPin, 
  CheckCircle2, 
  Terminal, 
  Activity,
  Award,
  ArrowRight, 
  Star, 
  Eye, 
  Users, 
  GraduationCap, 
  ChevronRight,
  Info
} from 'lucide-react';
import { JobListing } from '../types';

interface PublicLandingProps {
  onSearchChange: (title: string, loc: string) => void;
  onNavigateToJobs: () => void;
  onPostJobClick: () => void;
}

export default function PublicLanding({ onSearchChange, onNavigateToJobs, onPostJobClick }: PublicLandingProps) {
  const [localTitle, setLocalTitle] = React.useState('');
  const [localLoc, setLocalLoc] = React.useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchChange(localTitle, localLoc);
    onNavigateToJobs();
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative min-h-[750px] flex items-center overflow-hidden bg-surface-bright pb-12">
        <div className="absolute inset-0 dhaka-pattern pointer-events-none"></div>
        <div className="absolute top-0 right-0 w-1/3 h-full bg-primary-container opacity-[0.03] skew-x-[-15deg] translate-x-20"></div>
        
        <div className="container mx-auto px-10 max-w-7xl flex flex-col lg:flex-row items-center gap-12 z-10 pt-20">
          <div className="lg:w-3/5 space-y-8 text-left">
            <div className="space-y-4">
              <span className="inline-block bg-secondary-container text-on-secondary-container px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider">
                Nepal's Premier IT &amp; Professional Network
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-sans text-primary leading-tight mt-2">
                Empowering Nepal's <br /> 
                <span className="text-secondary text-5xl sm:text-6xl lg:text-7xl">Workforce</span>
              </h1>
              <p className="text-lg text-on-surface-variant max-w-xl leading-relaxed font-sans">
                Bridging the gap between exceptional local talent and global opportunities through radical transparency, equal opportunity, and technical excellence.
              </p>
            </div>

            {/* Search Bar Block */}
            <form onSubmit={handleSearchSubmit} className="bg-white p-3 rounded-2xl shadow-xl border border-outline-variant flex flex-col md:flex-row gap-3 max-w-3xl">
              <div className="flex-1 flex items-center px-4 gap-3 bg-slate-50 rounded-xl">
                <Search className="w-5 h-5 text-outline shrink-0" />
                <input 
                  type="text" 
                  value={localTitle}
                  onChange={(e) => setLocalTitle(e.target.value)}
                  className="w-full bg-transparent border-0 focus:outline-none focus:ring-0 text-on-surface placeholder:text-outline font-sans text-sm py-4.5" 
                  placeholder="Job title, skills, or company"
                />
              </div>
              <div className="hidden md:block w-px h-10 bg-outline-variant self-center"></div>
              <div className="flex-1 flex items-center px-4 gap-3 bg-slate-50 rounded-xl">
                <MapPin className="w-5 h-5 text-outline shrink-0" />
                <input 
                  type="text" 
                  value={localLoc}
                  onChange={(e) => setLocalLoc(e.target.value)}
                  className="w-full bg-transparent border-0 focus:outline-none focus:ring-0 text-on-surface placeholder:text-outline font-sans text-sm py-4.5" 
                  placeholder="Kathmandu, Pokhara, Remote"
                />
              </div>
              <button type="submit" className="bg-primary hover:bg-primary-container text-on-primary px-8 py-4.5 rounded-xl font-semibold text-sm transition-all transform active:scale-95 shadow-lg shrink-0">
                Search Jobs
              </button>
            </form>

            <div className="flex flex-wrap gap-6 text-on-surface-variant text-sm pt-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-secondary fill-secondary-container" /> 
                <span className="font-semibold text-on-surface">Verified Employers</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-secondary fill-secondary-container" /> 
                <span className="font-semibold text-on-surface">Transparent Pay</span>
              </div>
            </div>
          </div>

          <div className="lg:w-2/5 relative">
            <div className="relative z-10 rounded-2xl overflow-hidden shadow-2xl border-4 border-white aspect-[4/3] sm:aspect-auto">
              <img 
                alt="Professional team collaborating in Kathmandu Office" 
                className="w-full h-[450px] object-cover" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAl_IxgvEzjlGo71JtuNdRmpJns16TDB6e8SRxuYi5WRr-phfFTp_z7DzIPRR9R7j1SVHCDXTZw3VDXkbgwBibLsUo_bqwPBIajECKmq1Tv5WGCFkWX2QXxzOT_Nt-PiLww1P447-tT2tYdUSNiCYMFncbkzwU5zvtqX3PAnhy57tpmHNBTRHWeFXIGjkxgiHuMZPg4aojJTKNlZYsjSdviRhnOTps6r_pH6LZ61mpMYqMDsR3hBhaKl7jfO8NxbSGt5XlTgL2oSqX5"
                referrerPolicy="no-referrer"
              />
            </div>
            
            {/* Overlay Active Professionals */}
            <div className="absolute -bottom-6 -left-6 bg-secondary-fixed text-on-secondary-fixed p-6 rounded-xl shadow-lg z-20 transition hover:scale-105 border border-secondary-container/20">
              <p className="text-4xl font-extrabold mb-1 tracking-tight leading-none text-primary">12k+</p>
              <p className="text-xs font-semibold text-on-secondary-fixed-variant uppercase tracking-wider">Active Professionals</p>
            </div>
            <div className="absolute -top-6 -right-6 w-32 h-32 bg-primary-fixed opacity-20 rounded-full blur-3xl"></div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-10 max-w-7xl">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
            <div className="space-y-3 text-left">
              <h2 className="text-3xl font-bold text-primary tracking-tight">Featured Categories</h2>
              <p className="text-on-surface-variant font-sans">Explore high-demand sectors in Nepal's growing economy.</p>
            </div>
            <button 
              onClick={onNavigateToJobs}
              className="text-secondary font-semibold text-sm flex items-center gap-1.5 hover:underline group shrink-0"
            >
              View All Categories 
              <ArrowRight className="w-4 h-4 transition group-hover:translate-x-1" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* IT & Software */}
            <div 
              onClick={onNavigateToJobs} 
              className="group p-8 rounded-2xl border border-outline-variant hover:border-secondary hover:shadow-xl transition-all duration-300 bg-surface text-left flex flex-col justify-between items-start cursor-pointer min-h-[280px]"
            >
              <div className="w-14 h-14 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center group-hover:scale-110 transition-transform">
                <Terminal className="w-6 h-6 text-on-primary" />
              </div>
              <div className="my-5">
                <h3 className="text-xl font-bold mb-2 text-primary">IT &amp; Software</h3>
                <p className="text-sm text-on-surface-variant">From software engineering to cloud architecture in the heart of Nepal's IT hubs.</p>
              </div>
              <div className="pt-4 border-t border-outline-variant w-full flex justify-between items-center text-on-surface-variant">
                <span className="text-xs font-semibold">1,240 Openings</span>
                <span className="bg-secondary-container text-on-secondary-container px-2.5 py-1 rounded-md text-xs font-semibold">Growth Sector</span>
              </div>
            </div>

            {/* Healthcare */}
            <div 
              onClick={onNavigateToJobs} 
              className="group p-8 rounded-2xl border border-outline-variant hover:border-secondary hover:shadow-xl transition-all duration-300 bg-surface text-left flex flex-col justify-between items-start cursor-pointer min-h-[280px]"
            >
              <div className="w-14 h-14 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center group-hover:scale-110 transition-transform">
                <Activity className="w-6 h-6 text-primary" />
              </div>
              <div className="my-5">
                <h3 className="text-xl font-bold mb-2 text-primary">Healthcare</h3>
                <p className="text-sm text-on-surface-variant">Advancing patient care through specialized medical staffing and administrative roles.</p>
              </div>
              <div className="pt-4 border-t border-outline-variant w-full flex justify-between items-center text-on-surface-variant">
                <span className="text-xs font-semibold">850 Openings</span>
                <span className="bg-surface-variant text-on-surface-variant px-2.5 py-1 rounded-md text-xs font-semibold">High Demand</span>
              </div>
            </div>

            {/* Finance */}
            <div 
              onClick={onNavigateToJobs} 
              className="group p-8 rounded-2xl border border-outline-variant hover:border-secondary hover:shadow-xl transition-all duration-300 bg-surface text-left flex flex-col justify-between items-start cursor-pointer min-h-[280px]"
            >
              <div className="w-14 h-14 rounded-xl bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center group-hover:scale-110 transition-transform">
                <Award className="w-6 h-6 text-secondary" />
              </div>
              <div className="my-5">
                <h3 className="text-xl font-bold mb-2 text-primary">Finance</h3>
                <p className="text-sm text-on-surface-variant">Stability and growth in banking, insurance, and enterprise financial planning.</p>
              </div>
              <div className="pt-4 border-t border-outline-variant w-full flex justify-between items-center text-on-surface-variant">
                <span className="text-xs font-semibold">620 Openings</span>
                <span className="bg-surface-variant text-on-surface-variant px-2.5 py-1 rounded-md text-xs font-semibold">Corporate</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us / Impact Section */}
      <section className="py-24 bg-surface-container-low relative overflow-hidden text-left">
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-secondary opacity-5 rounded-full blur-3xl"></div>
        <div className="container mx-auto px-10 max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          
          <div className="order-2 lg:order-1 relative">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4 pt-12">
                <div className="rounded-xl overflow-hidden shadow-lg border border-outline-variant h-64">
                  <img 
                    alt="Mentorship and professional collaboration" 
                    className="w-full h-full object-cover" 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuD-wutnYkSIfHGYW6THpXaeGdahaNWxrioz12s6ZPw_WwhfYMELs0WtJLHdhEm052PQR2GXmkIdecE-bfO1yFO0W_vWHvF0nlFSiBaOINeSjPCa3RbO8rEUJCas3HC57Guk5cRRC6lGLXPdaxsl9gjvqsixxvOkXSpRwUOBablr2gZxXAe1HFEsuvImn0V5Mp4SroIZnCkfgMUxAAbA1ugw6oRtw6kPfP24X2CQyHY635eq7bIg0_8lH8S9KbDVkKkVh6o7IxLSglPC" 
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="bg-primary p-8 rounded-xl text-on-primary">
                  <p className="text-4xl font-extrabold mb-1">94%</p>
                  <p className="text-xs tracking-wider uppercase font-semibold text-primary-fixed">Retention Rate</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-secondary-container text-on-secondary-container p-8 rounded-xl border border-secondary/10">
                  <Star className="w-8 h-8 text-secondary fill-secondary mb-3" />
                  <h4 className="text-lg font-bold">Top Rated Agency</h4>
                  <p className="text-xs mt-2 text-on-secondary-container/80">Ranked #1 for professional IT staffing in the Himalayan region.</p>
                </div>
                <div className="rounded-xl overflow-hidden shadow-lg border border-outline-variant h-64">
                  <img 
                    alt="Developer working on coding setup" 
                    className="w-full h-full object-cover" 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuA_WnV0mEWqGsYUzdbvDVmNwqdNdIBOgM2JhoXNy_MYRBe8zsMkUE1LxDuoYUcvNe9Q4IoNe313LBxkB6gQjXVTnN2X40mygl60IV6pisbji-UA3BhPGyoLw0gmqMRaamGEQGqlOx5aqiLIqmN7-cx3QNBrjonlAcMEhSQsv2_U3sEunrOfld36Y_1EmAF5dhXxvKZiB_fiwva5xKCOIUwJjwSqkvZhD-aPuppjTOP5mLzHRkoak3qQ6VVYZhBvK1u6pJSv5TSSeFQu"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2 space-y-8">
            <div className="space-y-4">
              <h2 className="text-3xl lg:text-4xl font-bold text-primary tracking-tight font-sans">
                Impacting Nepal's Economy, One Job at a Time
              </h2>
              <p className="text-on-surface-variant text-base leading-relaxed">
                We are more than just a recruitment platform. We are building the infrastructure for Nepal's professional future by focusing on three core pillars of impact.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shrink-0 shadow-md">
                  <Eye className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-primary mb-1">Radical Transparency</h4>
                  <p className="text-sm text-on-surface-variant leading-relaxed">We mandate salary range disclosures for all listings, ensuring you know your worth before the first interview.</p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shrink-0 shadow-md">
                  <Users className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-primary mb-1">Equal Opportunity</h4>
                  <p className="text-sm text-on-surface-variant leading-relaxed">Our blind-recruitment algorithms minimize bias, focusing purely on skill and cultural alignment for Nepalese talent.</p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shrink-0 shadow-md">
                  <GraduationCap className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-primary mb-1">Skill Elevation</h4>
                  <p className="text-sm text-on-surface-variant leading-relaxed">Complimentary technical assessments and CV workshops to help candidates meet international standards.</p>
                </div>
              </div>
            </div>

            <div className="pt-4">
              <button 
                onClick={onNavigateToJobs}
                className="bg-primary hover:bg-primary-container text-on-primary px-8 py-4 rounded-xl font-semibold flex items-center gap-2 shadow-lg transition active:scale-95"
              >
                Learn About Our Mission 
                <Info className="w-4 h-4 text-secondary" />
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* Newsletter Block */}
      <section className="py-20 bg-primary text-on-primary text-center px-10 relative overflow-hidden">
        <div className="absolute inset-0 dhaka-pattern opacity-5 pointer-events-none"></div>
        <div className="max-w-3xl mx-auto space-y-8 relative z-10">
          <h2 className="text-3xl font-bold tracking-tight">Ready to Elevate Your Career?</h2>
          <p className="text-lg text-primary-fixed opacity-90 max-w-xl mx-auto leading-relaxed">
            Join 50,000+ professionals getting weekly job alerts and career insights tailored for the Nepalese market.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto">
            <input 
              className="flex-1 rounded-xl px-5 py-4 bg-white/10 border border-white/20 text-white placeholder:text-white/50 focus:bg-white/20 focus:ring-2 focus:ring-secondary outline-none transition" 
              placeholder="your@email.com" 
              type="email"
            />
            <button className="bg-secondary text-on-secondary px-8 py-4 rounded-xl font-semibold hover:brightness-110 active:scale-95 transition shadow-lg">
              Subscribe Now
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
