import { Request, Response } from 'express';
import { getSeekerByEmail, registerSeeker, updateSeekerProfile, getCompanyByEmail, registerCompany } from '../db.js';

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password, role } = req.body;
    console.log("[Auth] Debug: Received login request. Role:", role, "Email:", email);
    if (!email || !password || !role) {
      return res.status(400).json({ error: "Email, password and role are required." });
    }

    if (role === "JobSeeker") {
      const seeker = await getSeekerByEmail(email);
      console.log("[Auth] Debug: Fetching seeker with email:", email, "Result:", JSON.stringify(seeker));
      if (!seeker) {
        console.log("[Auth] Debug: Seeker not found.");
        return res.status(401).json({ error: `User not found: ${email}. Available roles for this email might differ or registration failed. Check DB state.` });
      }
      console.log("[Auth] Debug: Seeker found, comparing password. Provided:", password, "DB:", seeker.password);
      if (seeker.password !== password) {
        console.log("[Auth] Debug: Incorrect password. P:", password, "DBP:", seeker.password);
        return res.status(401).json({ error: "Incorrect password entered." });
      }
      return res.json({
        status: "success",
        role: "JobSeeker",
        user: {
          name: seeker.full_name,
          email: seeker.email,
          phone: seeker.phone,
          portfolioUrl: seeker.resume,
          resumeUploaded: true,
          education: seeker.education,
          experience: seeker.experience,
          skills: seeker.skills ? seeker.skills.split(",").map((s: string) => s.trim()) : [],
          bio: seeker.bio
        }
      });
    } else {
      const company = await getCompanyByEmail(email);
      console.log("[Auth] Debug: Fetching company with email:", email);
      if (!company) {
        console.log("[Auth] Debug: Company not found.");
        return res.status(401).json({ error: "Invalid login credentials for Recruiter/Company." });
      }
      console.log("[Auth] Debug: Company found, comparing password. Provided:", password, "DB:", company.password);
      if (company.password !== password) {
        console.log("[Auth] Debug: Incorrect password.");
        return res.status(401).json({ error: "Incorrect password entered." });
      }
      return res.json({
        status: "success",
        role: "Employer",
        user: {
          name: company.company_name,
          email: company.email,
          website: company.website,
          location: company.location,
          description: company.description,
          logo: company.logo
        }
      });
    }
  } catch (err: any) {
    console.error("Login route error:", err);
    res.status(500).json({ error: err.message || "Internal auth failure" });
  }
};

export const registerSeekerHandler = async (req: Request, res: Response) => {
  try {
    const { fullName, email, password, phone, education, experience, skills, bio } = req.body;
    if (!fullName || !email || !password) {
      return res.status(400).json({ error: "Full Name, Email and Password are required." });
    }

    const existing = await getSeekerByEmail(email);
    if (existing) {
      return res.status(409).json({ error: "The specified email address is already registered." });
    }

    const newUser = await registerSeeker({
      fullName,
      email,
      passwordHash: password, // Store password
      phone: phone || "9841334455",
      education: education || "Tribhuvan University (IOE)",
      experience: experience || "Mid Level",
      skills: skills || "React, TypeScript, CSS",
      bio: bio || "Professional Software Developer"
    });

    res.json({
      status: "success",
      user: {
        name: newUser.full_name,
        email: newUser.email,
        phone: newUser.phone,
        portfolioUrl: "", 
        resumeUploaded: true,
        education: newUser.education,
        experience: newUser.experience,
        skills: newUser.skills ? newUser.skills.split(",").map((s: string) => s.trim()) : [],
        bio: newUser.bio
      }
    });
  } catch (err: any) {
    console.error("Seeker signup error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const registerCompanyHandler = async (req: Request, res: Response) => {
  try {
    const { companyName, email, password, website, location, description } = req.body;
    if (!companyName || !email || !password) {
      return res.status(400).json({ error: "Company Name, Email and Password are required." });
    }

    const existing = await getCompanyByEmail(email);
    if (existing) {
      return res.status(409).json({ error: "An employer account is already using that email address." });
    }

    const newComp = await registerCompany({
      companyName,
      email,
      passwordHash: password,
      website: website || "https://elevate.np",
      location: location || "Kathmandu, Nepal",
      description: description || "Leading tech development company."
    });

    res.json({
      status: "success",
      user: {
        name: newComp.company_name,
        email: newComp.email,
        website: newComp.website,
        location: newComp.location,
        description: newComp.description,
        logo: newComp.logo
      }
    });
  } catch (err: any) {
    console.error("Company register error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const { email, fullName, phone, portfolioUrl, education, experience, skills, bio } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Primary identifier email is required." });
    }

    const updated = await updateSeekerProfile(email, {
      fullName,
      phone,
      portfolioUrl,
      education,
      experience,
      skills,
      bio
    });

    res.json({
      status: "success",
      user: {
        name: updated.full_name,
        email: updated.email,
        phone: updated.phone,
        portfolioUrl: updated.resume,
        resumeUploaded: true,
        education: updated.education,
        experience: updated.experience,
        skills: updated.skills ? updated.skills.split(",").map((s: string) => s.trim()) : [],
        bio: updated.bio
      }
    });
  } catch (err: any) {
    console.error("Profile update error:", err);
    res.status(500).json({ error: err.message });
  }
};
