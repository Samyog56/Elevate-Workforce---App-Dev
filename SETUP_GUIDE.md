# Elevate Workforce Solutions
## Enterprise Job Portal Management System — Localhost Deployment Guide

This workspace has been architected to align with elite engineering principles. Below is the comprehensive procedural guide for installing and running the entire unified React + Node.js Express full-stack application on your local workstation with a **XAMPP / phpMyAdmin / MySQL** environment.

---

## 🏗️ 1. ARCHITECTURAL OVERVIEW
The system utilizes a modern decoupled stack:
* **Frontend UI/UX Engine**: React 19 + TypeScript + Vite + Tailwind CSS (configured utilizing modern, lightweight animations via `motion` and `lucide-react` icons).
* **Backend Server**: Node.js + Express using clean Model-View-Controller (MVC) organization principles.
* **Database Layer**: Normalize relational MySQL database run through XAMPP / MariaDB.

---

## 💾 2. DATABASE PREPARATION (XAMPP / PHPMYADMIN)

To seed your local database instances:

1. **Activate XAMPP Control Panel**:
   * Open the XAMPP Application.
   * Start **Apache** (Web Server).
   * Start **MySQL** (Database Server).

2. **Access phpMyAdmin**:
   * Direct your browser to: `http://localhost/phpmyadmin/`.

3. **Establish Database**:
   * Select the **SQL** tab or click **New** in the sidebar.
   * Type: `CREATE DATABASE IF NOT EXISTS elevate_workforce DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
   * Hit **Go**.

4. **Import Database Schema**:
   * Navigate inside the newly created `elevate_workforce` database.
   * Go to the **Import** tab.
   * Click **Choose File** and select the `/database.sql` exported from this codebase.
   * Leave settings default and click **Import** (or **Go**).
   * All normalized tables (`users`, `companies`, `jobs`, `applications`, `saved_jobs`, `admin_logs`), foreign key constraints, indexes, and Kathmandu/Nepal recruiting data are now populated.

---

## ⚙️ 3. LOCAL ENVIRONMENT SEPARATION (`.env`)

At the root directory of your cloned system, create or modify your `.env` configuration. Since a real MySQL cluster is absent in the sandbox browser preview environment, the server is uniquely designed with a **Graceful Dual-Mode Engine**: if local credentials are absent, it operates in memory; if credentials are valid, it bonds natively with your localhost XAMPP MariaDB port!

Create a file named `.env` locally:

```env
# SERVER HOST CONFIGURATION
PORT=3000
NODE_ENV=development

# LOCALHOST XAMPP MYSQL CONNECTION DETAILS
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=""
DB_NAME=elevate_workforce

# CRYPTOGRAPHIC COMPLIANCE CORES
JWT_SECRET=ElevateWorkforceHighSecuritySecretSignature2026Key
```

---

## 🚀 4. INITIATE SYSTEM ON LOCALHOST

### Step A: Clone & Codebase Synchronization
1. Transfer the workspace directory/ZIP to your working partition (e.g., `C:/xampp/htdocs/elevate-portal` or any standalone directory).
2. Open terminal in the directory.

### Step B: Install All Dependencies
Execute the unified script to install required packages (all type definitions, bundlers, and runtime engines are ready in the manifest):
```bash
npm install
```

*(Optional: To add offline mysql driver support on your local device, run):*
```bash
npm install mysql2
```

### Step C: Execute Developer Server
Kick off Vite and Node server:
```bash
npm run dev
```

The terminal will bind the environment. Turn on your browser and access:
```text
http://localhost:3000
```

---

## 🛡️ 5. COMPREHENSIVE SEED ACCOUNTS
To test role-based authentication rules easily on your localhost, you can log in with:

| User Role | Username / Email | Password | Simulated Scope |
| :--- | :--- | :--- | :--- |
| **Job Seeker** | `alexander@elevate.np` | `password123` | Upload resumes, submit applications and view statuses in Kathmandu. |
| **Employer** | `employer@elevate.np` | `password123` | Managed by **Code Art Web Tech**. Add/delete jobs, examine applicant profiles and match indexes. |
| **System Admin** | `admin@elevate.np` | `password123` | Complete platform moderation log insights, and user telemetry. |

---

## 📂 6. MODEL-VIEW-CONTROLLER STRUCTURAL MAPPING

Your physical components are structured in a standardized MVC folder pattern as described in professional IT architectures:

```text
├── database.sql           # Complete MySQL query export with seed records
├── SETUP_GUIDE.md         # This technical operational blueprint
├── package.json           # Declarative manifest with task scripts
├── src/
│   ├── types.ts           # Unified static type definitions (Seeker, Job, Application)
│   ├── mockData.ts        # Seed data matrices and mockup harnesses
│   ├── App.tsx            # Main authentication gatekeeper & route manager
│   ├── components/
│   │   ├── Login.tsx            # Dual role-based entry validator
│   │   ├── PublicLanding.tsx    # Showcase portal with statistics widgets
│   │   ├── FindJobs.tsx         # Job feed with multi-mode criteria filters
│   │   ├── SeekerDashboard.tsx  # Job candidate control panel and tracking
│   │   └── EmployerDashboard.tsx# Hire and applicant reviewing engine
```
