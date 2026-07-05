import { Request, Response } from 'express';
import { getApplications, submitApplication, deleteApplication, updateApplicationStatus } from '../db.js';

export const getAllApplications = async (req: Request, res: Response) => {
  try {
    const submissions = await getApplications();
    res.json(submissions);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const submitNewApplication = async (req: Request, res: Response) => {
  try {
    const { userEmail, jobId, education, experience, matchPercentage, resume } = req.body;
    if (!userEmail || !jobId) {
      return res.status(400).json({ error: "Email & Job ID are required to register application." });
    }

    const newApp = await submitApplication({
      userEmail,
      jobId,
      education: education || "College Degree",
      experience: experience || "Core Technical Position",
      matchPercentage: matchPercentage || 85.0,
      resume: resume
    });
    console.log(`[API /api/applications] Application received: userEmail=${userEmail}, jobId=${jobId}, resume=${resume}`);

    res.json(newApp);
  } catch (err: any) {
    console.error("Submit application error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const deleteUserApplication = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await deleteApplication(id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const updateApplication = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const { status } = req.body;
    
    if (!status) {
      return res.status(400).json({ error: "Status is required" });
    }

    await updateApplicationStatus(id, status);
    res.json({ success: true, status });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};
