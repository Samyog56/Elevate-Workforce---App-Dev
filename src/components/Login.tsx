import React from 'react';
import { 
  User, 
  Building2, 
  Eye, 
  EyeOff, 
  Lock, 
  Mail, 
  ArrowRight, 
  Phone, 
  BookOpen, 
  Briefcase, 
  Layers, 
  Globe, 
  FileText,
  Sparkles
} from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (
    role: 'JobSeeker' | 'Employer', 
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
  ) => void;
  initialRole?: 'JobSeeker' | 'Employer';
  onBackToHome: () => void;
}

export default function Login({ onLoginSuccess, initialRole = 'JobSeeker', onBackToHome }: LoginProps) {
  const [selectedRole, setSelectedRole] = React.useState<'JobSeeker' | 'Employer'>(initialRole);
  const [authMode, setAuthMode] = React.useState<'login' | 'register'>('login');
  
  // Basic states
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [fullName, setFullName] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState('');
  const [successMsg, setSuccessMsg] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);

  // Job Seeker Registration States
  const [phone, setPhone] = React.useState('');
  const [education, setEducation] = React.useState('');
  const [experienceLevel, setExperienceLevel] = React.useState<'Entry Level' | 'Mid Level' | 'Senior Level'>('Entry Level');
  const [skillsCsv, setSkillsCsv] = React.useState('');

  // Employer Registration States
  const [companyName, setCompanyName] = React.useState('');
  const [companyLocation, setCompanyLocation] = React.useState('');
  const [companyWebsite, setCompanyWebsite] = React.useState('');
  const [companyDesc, setCompanyDesc] = React.useState('');

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // Common validations
    if (!email || !password) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters in length.');
      return;
    }

    if (authMode === 'register') {
      if (selectedRole === 'JobSeeker') {
        if (!fullName) {
          setErrorMsg('Please specify your Full Name.');
          return;
        }
        if (!phone) {
          setErrorMsg('Please specify your active Phone Number.');
          return;
        }
      } else {
        if (!companyName) {
          setErrorMsg('Please specify your registered Company Name.');
          return;
        }
        if (!fullName) {
          setErrorMsg('Please specify your name as the Contact Representative.');
          return;
        }
        if (!companyLocation) {
          setErrorMsg('Please provide your corporate office location in Nepal.');
          return;
        }
      }
    }

    setIsLoading(true);

    // Dynamic Full-Stack API Integration with live database operations
    const performAuth = async () => {
      try {
        if (authMode === 'login') {
          const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, role: selectedRole })
          });

          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || 'Authentication check failed.');
          }

          onLoginSuccess(
            data.role, 
            data.user.email, 
            data.user.name, 
            selectedRole === 'JobSeeker' ? {
              phone: data.user.phone,
              education: data.user.education,
              experience: data.user.experience,
              skills: data.user.skills,
              companyDesc: data.user.bio
            } : {
              companyLocation: data.user.location,
              companyWebsite: data.user.website,
              companyDesc: data.user.description
            }
          );
        } else {
          // Register Mode
          if (selectedRole === 'JobSeeker') {
            const res = await fetch('/api/auth/register-seeker', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                fullName,
                email,
                password,
                phone,
                education,
                experience: experienceLevel,
                skills: skillsCsv
              })
            });

            const data = await res.json();
            if (!res.ok) {
              throw new Error(data.error || 'JobSeeker recruitment signup failed.');
            }

            setSuccessMsg('Candidate account registered instantly inside database registry!');
            setTimeout(() => {
              onLoginSuccess('JobSeeker', data.user.email, data.user.name, {
                phone: data.user.phone,
                education: data.user.education,
                experience: data.user.experience,
                skills: data.user.skills,
                companyDesc: data.user.bio
              });
            }, 800);
          } else {
            // Employer
            const res = await fetch('/api/auth/register-company', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                companyName,
                email,
                password,
                website: companyWebsite,
                location: companyLocation,
                description: companyDesc
              })
            });

            const data = await res.json();
            if (!res.ok) {
              throw new Error(data.error || 'Employer client registration failed.');
            }

            setSuccessMsg('Recruiter organization recorded successfully inside the directory database!');
            setTimeout(() => {
              onLoginSuccess('Employer', data.user.email, data.user.name, {
                companyLocation: data.user.location,
                companyWebsite: data.user.website,
                companyDesc: data.user.description
              });
            }, 800);
          }
        }
      } catch (err: any) {
        setErrorMsg(err.message || 'Server connection issue, please check XAMPP services.');
      } finally {
        setIsLoading(false);
      }
    };

    performAuth();
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-16 px-6 bg-slate-50 relative overflow-hidden">
      {/* Visual Background Accent Gradients */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary opacity-5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent opacity-5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-lg relative z-10">
        {/* App Greeting Banner */}
        <div className="text-center mb-8">
          <span 
            onClick={onBackToHome}
            className="text-2xl font-extrabold text-primary cursor-pointer tracking-tight inline-block hover:opacity-80 transition"
          >
            Elevate Workforce Solutions
          </span>
          <p className="text-xs text-on-surface-variant font-semibold mt-1 uppercase tracking-wider">
            Employment Agency Nepal — Secure Staffing Portal
          </p>
        </div>

        {/* Outer Card Cover */}
        <div className="bg-white rounded-3xl shadow-xl border border-outline-variant/60 overflow-hidden backdrop-blur-md">
          {/* Main Persona Selector Tabs */}
          <div className="flex border-b border-outline-variant/50 p-2 bg-slate-50">
            <button
              type="button"
              onClick={() => {
                setSelectedRole('JobSeeker');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl text-xs font-bold transition-all ${
                selectedRole === 'JobSeeker'
                  ? 'bg-white text-primary shadow-xs border border-outline-variant/30'
                  : 'text-on-surface-variant hover:text-primary hover:bg-white/40'
              }`}
            >
              <User className="w-4 h-4 shrink-0" />
              <span>Job Seeker Candidate</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedRole('Employer');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl text-xs font-bold transition-all ${
                selectedRole === 'Employer'
                  ? 'bg-white text-primary shadow-xs border border-outline-variant/30'
                  : 'text-on-surface-variant hover:text-primary hover:bg-white/40'
              }`}
            >
              <Building2 className="w-4 h-4 shrink-0" />
              <span>Employer / Recruiter</span>
            </button>
          </div>

          <div className="p-8">
            {/* Header Content switching according to role/state */}
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-bold text-primary tracking-tight">
                  {authMode === 'login' ? 'Welcome Back!' : 'Create New Account'}
                </h3>
                <p className="text-xs text-on-surface-variant mt-1">
                  {selectedRole === 'JobSeeker' 
                    ? (authMode === 'login' ? 'Access your career details & submit applications.' : 'Join Elevate as a seeker and get hired by top firms.')
                    : (authMode === 'login' ? 'Manage your corporate listings & review candidates.' : 'Register your company and start hiring Nepalese talent.')
                  }
                </p>
              </div>

              {/* Toggle Login or Register status pill */}
              <button
                type="button"
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login');
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className="text-[11px] font-bold uppercase tracking-wider text-secondary border border-secondary/20 hover:bg-slate-50 px-3 py-1.5 rounded-lg transition"
              >
                {authMode === 'login' ? 'Register Instead' : 'Have Account? Login'}
              </button>
            </div>

            {/* Notifications and messages area */}
            {errorMsg && (
              <div className="mb-5 p-4 bg-red-50 border-l-4 border-red-500 rounded-xl text-left">
                <p className="text-xs text-red-600 font-semibold">{errorMsg}</p>
              </div>
            )}

            {successMsg && (
              <div className="mb-5 p-4 bg-teal-50 border-l-4 border-teal-500 rounded-xl text-left">
                <p className="text-xs text-teal-600 font-semibold">{successMsg}</p>
              </div>
            )}

            {/* Authentication Fields Dynamic Form */}
            <form onSubmit={handleFormSubmit} className="space-y-4 text-left">
              {/* REGISTER ONLY FIELDS */}
              {authMode === 'register' && (
                <>
                  {selectedRole === 'JobSeeker' ? (
                    /* Job Seeker Signup Fields */
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wide">
                          Full Name
                        </label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                            <User className="w-4 h-4" />
                          </span>
                          <input
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-sm transition"
                            placeholder="e.g. Ramesh Thapa"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wide">
                          Phone Number
                        </label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                            <Phone className="w-4 h-4" />
                          </span>
                          <input
                            type="tel"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-sm transition"
                            placeholder="e.g. 9841XXXXXX"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wide">
                          Education / Degrees
                        </label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                            <BookOpen className="w-4 h-4" />
                          </span>
                          <input
                            type="text"
                            value={education}
                            onChange={(e) => setEducation(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-sm transition"
                            placeholder="e.g. Tribhuvan University"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wide">
                          Experience Level
                        </label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                            <Briefcase className="w-4 h-4" />
                          </span>
                          <select
                            value={experienceLevel}
                            onChange={(e) => setExperienceLevel(e.target.value as any)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-sm transition bg-white"
                          >
                            <option value="Entry Level">Entry Level (Fresher)</option>
                            <option value="Mid Level">Mid Level (1-3 yrs)</option>
                            <option value="Senior Level">Senior Level (3+ yrs)</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wide">
                          Technical Skills
                        </label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                            <Layers className="w-4 h-4" />
                          </span>
                          <input
                            type="text"
                            value={skillsCsv}
                            onChange={(e) => setSkillsCsv(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-sm transition"
                            placeholder="React, CSS, SQL, Figma"
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Employer Signup Fields */
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wide">
                          Company Registered Name
                        </label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                            <Building2 className="w-4 h-4" />
                          </span>
                          <input
                            type="text"
                            required
                            value={companyName}
                            onChange={(e) => setCompanyName(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-sm transition"
                            placeholder="e.g. Kathmandu Software Labs"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wide">
                          Representative Full Name
                        </label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                            <User className="w-4 h-4" />
                          </span>
                          <input
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-sm transition"
                            placeholder="e.g. Sunita Adhikari"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wide">
                          Nepal HQ Location
                        </label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                            <Briefcase className="w-4 h-4" />
                          </span>
                          <input
                            type="text"
                            required
                            value={companyLocation}
                            onChange={(e) => setCompanyLocation(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-sm transition"
                            placeholder="e.g. Kamaladi, Kathmandu"
                          />
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wide">
                          Company Web Address (Website)
                        </label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                            <Globe className="w-4 h-4" />
                          </span>
                          <input
                            type="url"
                            value={companyWebsite}
                            onChange={(e) => setCompanyWebsite(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-sm transition"
                            placeholder="https://mycompany.com.np"
                          />
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wide">
                          Company Profile Overview
                        </label>
                        <div className="relative">
                          <span className="absolute top-3 left-3.5 pointer-events-none text-slate-400">
                            <FileText className="w-4 h-4" />
                          </span>
                          <textarea
                            rows={2}
                            value={companyDesc}
                            onChange={(e) => setCompanyDesc(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-sm transition resize-none"
                            placeholder="Tell us briefly about your business..."
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* BOTH LOGIN & REGISTER MAIN AUTHENTICATION CORES */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className={authMode === 'login' ? 'sm:col-span-2' : ''}>
                  <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wide">
                    Email Address
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-4 h-4" />
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-sm transition"
                      placeholder={selectedRole === 'JobSeeker' ? 'name@domain.com' : 'hr@company.com'}
                    />
                  </div>
                </div>

                <div className={authMode === 'login' ? 'sm:col-span-2' : ''}>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold text-primary uppercase tracking-wide">
                      Password
                    </label>
                    {authMode === 'login' && (
                      <a 
                        href="#forgot" 
                        onClick={(e) => {
                          e.preventDefault();
                          alert("Your request is mock-cached! Simulating offline recovery code to default reset keys.");
                        }}
                        className="text-[11px] text-secondary hover:underline font-bold"
                      >
                        Forgot Password?
                      </a>
                    )}
                  </div>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-sm transition"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-primary transition"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Submit Active Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-primary hover:bg-secondary text-white font-bold py-3.5 px-4 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition duration-300 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer mt-4"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>{authMode === 'login' ? 'Authenticate Account' : 'Register & Log In'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Back to main public section links */}
        <p className="text-center text-xs text-on-surface-variant mt-6">
          Change mind?{' '}
          <button 
            onClick={onBackToHome}
            className="text-primary font-bold hover:underline cursor-pointer"
          >
            Return to Public Portal
          </button>
        </p>
      </div>
    </div>
  );
}
