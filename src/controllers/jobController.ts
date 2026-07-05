import { Request, Response } from 'express';
import { getJobs, createJob, updateJobStatus, deleteJob, getCompanyByEmail } from '../db.js';

export const listJobs = async (req: Request, res: Response) => {
  try {
    const listings = await getJobs();
    res.json(listings);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const createNewJob = async (req: Request, res: Response) => {
  try {
    const { companyEmail, title, category, salary, location, jobType, experienceLevel, description } = req.body;
    if (!companyEmail || !title || !category || !salary || !location) {
      return res.status(400).json({ error: "Please enter all required vacancy fields." });
    }

    const company = await getCompanyByEmail(companyEmail);
    if (!company) {
      return res.status(404).json({ error: "Company reference email not found." });
    }

    const activeJob = await createJob({
      companyId: String(company.id),
      title,
      category,
      salary,
      location,
      jobType,
      experienceLevel,
      description
    });

    res.json(activeJob);
  } catch (err: any) {
    console.error("Create job error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const updateJob = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    await updateJobStatus(id, status);
    res.json({ success: true, status });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const removeJob = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await deleteJob(id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};
