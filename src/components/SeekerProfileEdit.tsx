import React from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  Globe, 
  GraduationCap, 
  Briefcase, 
  Layers, 
  FileText, 
  Save, 
  Sparkles, 
  Plus, 
  X, 
  ArrowRight,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { SeekerProfile } from '../types';

interface SeekerProfileEditProps {
  seekerProfile: SeekerProfile;
  onSetSeekerProfile: React.Dispatch<React.SetStateAction<SeekerProfile>>;
}

export default function SeekerProfileEdit({ seekerProfile, onSetSeekerProfile }: SeekerProfileEditProps) {
  // Local edit states
  const [name, setName] = React.useState(seekerProfile.name);
  const [email, setEmail] = React.useState(seekerProfile.email);
  const [phone, setPhone] = React.useState(seekerProfile.phone || '');
  const [portfolioUrl, setPortfolioUrl] = React.useState(seekerProfile.portfolioUrl || '');
  const [education, setEducation] = React.useState(seekerProfile.education);
  const [experience, setExperience] = React.useState(seekerProfile.experience);
  const [bio, setBio] = React.useState(seekerProfile.bio || 'Experienced software professional exploring career growth opportunities through Elevate.');
  const [skillsInput, setSkillsInput] = React.useState(seekerProfile.skills.join(', '));
  const [avatarSeed, setAvatarSeed] = React.useState(seekerProfile.name || 'avatar');

  const [isLoading, setIsLoading] = React.useState(false);
  const [successMsg, setSuccessMsg] = React.useState('');
  const [errorMsg, setErrorMsg] = React.useState('');

  // Auto calculate profile completion strength
  const profileStrength = React.useMemo(() => {
    let score = 30; // base score for registering account
    if (name) score += 10;
    if (email) score += 10;
    if (phone) score += 10;
    if (portfolioUrl) score += 10;
    if (education) score += 10;
    if (bio && bio.length > 10) score += 10;
    if (skillsInput && skillsInput.trim().length > 0) score += 10;
    return score;
  }, [name, email, phone, portfolioUrl, education, bio, skillsInput]);

  const handleRegenerateAvatar = () => {
    const randomSeeds = ['John', 'Sita', 'Ramesh', 'Alex', 'Sarah', 'Kiran', 'Niranjan', 'Bina', 'Kabita', 'Praveen'];
    const selectedSeed = randomSeeds[Math.floor(Math.random() * randomSeeds.length)] + Math.floor(Math.random() * 100);
    setAvatarSeed(selectedSeed);
  };

  const handleSaveChanges = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    // Validations
    if (!name.trim()) {
      setErrorMsg('Full Name cannot be blank.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please specify a valid email address.');
      return;
    }
    if (!phone.trim()) {
      setErrorMsg('Phone Number is required for employer contacts.');
      return;
    }

    setIsLoading(true);

    const saveToServer = async () => {
      try {
        const res = await fetch('/api/profile', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: email.trim(),
            fullName: name.trim(),
            phone: phone.trim(),
            portfolioUrl: portfolioUrl.trim(),
            education: education.trim(),
            experience,
            skills: skillsInput,
            bio: bio.trim()
          })
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to sync with standard cloud database.');
        }

        onSetSeekerProfile({
          name: name.trim(),
          email: email.trim(),
          avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(avatarSeed)}`,
          phone: phone.trim(),
          portfolioUrl: portfolioUrl.trim(),
          resumeUploaded: true,
          education: education.trim(),
          experience: experience as any,
          skills: data.user.skills || [],
          bio: bio.trim()
        });

        setSuccessMsg('Your developer profile was saved instantly and synchronized across active recruiters!');
        
        // Clear alert after a brief latency
        setTimeout(() => {
          setSuccessMsg('');
        }, 4000);
      } catch (err: any) {
        setErrorMsg(err.message || 'Server connection details failed.');
      } finally {
        setIsLoading(false);
      }
    };

    saveToServer();
  };

  return (
    <div className="space-y-8 text-left">
      {/* Banner Title */}
      <div className="border-b border-outline-variant pb-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-primary">Manage My Profile</h2>
          <p className="text-xs text-on-surface-variant mt-1">Keep your details fresh so employers in Nepal can discover your skillsets.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Profile Strength:</span>
          <div className="flex items-center gap-2 bg-slate-50 border border-outline-variant rounded-xl px-3 py-1.5">
            <div className="w-16 bg-slate-200 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-secondary h-full rounded-full transition-all duration-500" 
                style={{ width: `${profileStrength}%` }}
              ></div>
            </div>
            <span className="text-xs font-bold text-secondary font-mono">{profileStrength}%</span>
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-teal-50 border-l-4 border-teal-500 rounded-xl flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs text-teal-800 font-bold">Successfully Synchronized</p>
            <p className="text-xs text-teal-600 mt-0.5">{successMsg}</p>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-xl">
          <p className="text-xs text-red-600 font-semibold">{errorMsg}</p>
        </div>
      )}

      <form onSubmit={handleSaveChanges} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Avatar & Portfolio quick links */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-outline-variant p-6 rounded-3xl shadow-sm text-center">
            <h3 className="text-xs font-bold uppercase tracking-wider text-primary mb-4 block">Candidate Identity</h3>

            <div className="relative inline-block mx-auto mb-4 group">
              <img 
                src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(avatarSeed)}`}
                alt="Profile Avatar" 
                className="w-24 h-24 rounded-full border-4 border-secondary/20 object-cover bg-slate-50 transition p-1"
                referrerPolicy="no-referrer"
              />
              <button
                type="button"
                onClick={handleRegenerateAvatar}
                className="absolute shrink-0 bottom-0 right-0 p-1.5 bg-secondary text-white rounded-full hover:brightness-110 active:scale-95 shadow-md flex items-center justify-center transition"
                title="Regenerate random seed avatar"
              >
                <Sparkles className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-sm font-bold text-primary truncate">{name || 'Your Name'}</p>
            <p className="text-xs text-on-surface-variant mt-0.5 truncate">{email || 'your-email@elevate.np'}</p>

            <div className="mt-4 pt-4 border-t border-dashed border-outline-variant space-y-2">
              <div className="flex justify-between text-xs text-on-surface-variant">
                <span>Account Tier:</span>
                <span className="font-bold text-secondary uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Normal
                </span>
              </div>
              <div className="flex justify-between text-xs text-on-surface-variant">
                <span>Resume CV uploaded:</span>
                <span className="font-semibold text-slate-700">Yes (Auto-linked)</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-outline-variant p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-primary block">Active Skills Tag-cloud</h3>
            <div className="flex flex-wrap gap-1.5">
              {skillsInput.split(',').map((skill, index) => {
                const cleanSkill = skill.trim();
                if (!cleanSkill) return null;
                return (
                  <span 
                    key={index} 
                    className="px-2.5 py-1 bg-secondary/5 border border-secondary/10 text-secondary text-xs font-medium rounded-lg"
                  >
                    {cleanSkill}
                  </span>
                )
              })}
            </div>
            <p className="text-[10px] text-on-surface-variant italic leading-normal">
              Type keywords inside the Technical Skills textfield to instantly render beautiful tags.
            </p>
          </div>
        </div>

        {/* Right Side: Fields Input Form */}
        <div className="lg:col-span-8 bg-white border border-outline-variant p-8 rounded-3xl shadow-sm space-y-6">
          <h3 className="text-sm font-bold text-primary pb-3 border-b border-light">Update Professional Details</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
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
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (avatarSeed === seekerProfile.name) {
                      setAvatarSeed(e.target.value);
                    }
                  }}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-sm transition"
                  placeholder="e.g. Ramesh Thapa"
                />
              </div>
            </div>

            <div>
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
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-sm transition cursor-not-allowed bg-slate-50 text-slate-500"
                  disabled
                  title="Contact your administrator or help center to change your primary email address."
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wide">
                Contact Phone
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
                Portfolio Website
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Globe className="w-4 h-4" />
                </span>
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-sm transition"
                  placeholder="https://ramesh.com.np"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wide">
                Highest Education / Degrees
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <GraduationCap className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-sm transition"
                  placeholder="e.g. B.Sc. CSIT, Tribhuvan University"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wide">
                Experience Tier
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Briefcase className="w-4 h-4" />
                </span>
                <select
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-sm transition bg-white"
                >
                  <option value="Entry Level">Entry Level (Fresher)</option>
                  <option value="Mid Level">Mid Level (1-3 yrs)</option>
                  <option value="Senior Level">Senior Level (3+ yrs)</option>
                </select>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wide">
                Technical Skills (Comma separated)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Layers className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-sm transition"
                  placeholder="React, TypeScript, CSS, SQL, Git"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wide">
                Professional Bio &amp; Summary
              </label>
              <div className="relative">
                <span className="absolute top-3 left-3.5 pointer-events-none text-slate-400">
                  <FileText className="w-4 h-4" />
                </span>
                <textarea
                  rows={4}
                  required
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-sm transition resize-none"
                  placeholder="Tell recruiters about yourself, career achievements, and tech goals..."
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-light flex justify-end">
            <button
              type="submit"
              disabled={isLoading}
              className="bg-primary hover:bg-secondary text-white font-bold py-3.5 px-6 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition duration-300 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <Save className="w-4 h-4 shrink-0" />
                  <span>Save Profile Details</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
