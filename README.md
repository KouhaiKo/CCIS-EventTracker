# CSU CCIS Event Tracker App

A frontend web application for the **College of Computing and Information Sciences (CCIS)** at *Caraga State University – Main Campus (Ampayon, Butuan City)*. Built with **React** and **Tailwind CSS**, it centralizes campus event discovery for students, event submission and management for CCIS organizations (**SITEs**, **ISS**, **CSS**), and listing moderation for **LSG Super Admins**.

---
## Tech Stack
- **Framework:** React (Vite)
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **State Management:** Client-side React state with structured mock data (`src/data/mockData.js`)
---

## Project Structure

```
ccis-event-tracker/
├── public/                     # Static public assets
├── src/
│   ├── components/
│   │   ├── AccountModal.jsx    # Profile & workspace switcher modal
│   │   ├── AuthViews.jsx       # Sign-in and student registration screens
│   │   ├── Header.jsx          # Top navigation bar and account trigger
│   │   ├── LsgAdminViews.jsx   # LSG Super Admin moderation queue & all-listings table
│   │   ├── OrgAdminViews.jsx   # Organization Admin event dashboard & create/edit forms
│   │   ├── Sidebar.jsx         # Role-based navigation sidebar
│   │   └── StudentViews.jsx    # Discover feed, monthly calendar, saved list, and event details
│   ├── data/
│   │   └── mockData.js         # Sample events, role profiles, and moderation audit records
│   ├── App.jsx                 # Main application routing, state, and role switching
│   ├── index.css               # Tailwind CSS imports and base styles
│   └── main.jsx                # React DOM entry point
├── index.html                  # HTML entry template
├── package.json                # Dependencies and npm scripts
└── vite.config.js              # Vite build and Tailwind configuration
```

Getting Started (Local Setup)
  Prerequisites
  - Node.js (v18 or higher recommended)
  - npm (comes bundled with Node.js)

1. Clone the repository:
[Bash]
  git clone https://github.com/KouhaiKo/CCIS-EventTracker.git
  cd ccis-event-tracker

2. Install dependencies:
  [Bash]
  npm install

3. Start the development server:
  [Bash]
  npm run dev
  
4. Open in browser:
  Visit the local URL shown in your terminal (typically http://localhost:5173/).











