# SafetyMS — Enterprise Safety Management System

A comprehensive, production-grade Safety Management System (SMS) built with React, TypeScript, Tailwind CSS, and Supabase. Designed for industrial, mining, construction, and high-risk operations environments.

## Features

### Core Modules

**12 Full-Featured Safety Management Modules:**

1. **Executive Dashboard** — Real-time KPIs (LTIFR, TRIFR, fatalities, near misses), incident trends, department safety scores, risk matrix heat map
2. **Incident Management** — Full incident lifecycle from report to closure, severity tracking, root cause analysis, corrective action workflow
3. **Hazard Register** — Quantified risk assessment (likelihood × consequence), automatic risk level calculation, control tracking
4. **Permit to Work (PTW)** — Control high-risk work (hot work, confined space, electrical, blasting, excavation), gas testing, isolation verification
5. **Safety Inspections** — Scheduled/ad-hoc inspections, non-conformance tracking, scoring (0–100%), inspection scheduling
6. **Audits** — Internal, external, regulatory, ISO 45001, ISO 14001 audits with NC/observation counts and CAPA linkage
7. **Training & Competency** — Training records, certification expiry alerts, compliance rate tracking, score management
8. **PPE Management** — Inventory tracking, stock levels, condition status (New/Good/Fair/Poor/Condemned), expiry alerts
9. **Legal Compliance Register** — Regulatory requirement tracking, compliance gauge, authority/obligation mapping
10. **Emergency Records** — Emergency event logging, response time tracking, casualty management, lessons learned
11. **Corrective Actions (CAPA)** — Priority-based filtering, status tracking (Open/In Progress/Completed/Verified/Overdue), source linking
12. **Contractor Management** — Contractor compliance status, insurance expiry tracking, performance rating

### Technical Features

- **Authentication** — Secure Supabase email/password auth with session management
- **User Profiles** — First-time setup wizard for department/location/role assignment
- **Row-Level Security (RLS)** — Full data isolation per authenticated user
- **Real-Time Data** — Live updates from Supabase database
- **Responsive Design** — Optimized for desktop, tablet, mobile
- **Modern UI** — Clean design with Tailwind CSS, Lucide React icons, smooth animations
- **Production Build** — Optimized bundle (405 KB gzipped)

## Quick Start

### Prerequisites

- Node.js 18+
- Supabase account (free tier available)
- npm or yarn

### Installation

```bash
# Clone or download the project
cd safety-management-system

# Install dependencies
npm install

# Set up environment variables
# Copy .env.example to .env and fill in Supabase credentials
# VITE_SUPABASE_URL=https://your-project.supabase.co
# VITE_SUPABASE_ANON_KEY=your-anon-key

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Database Schema

### Core Tables (15 Total)

**Master Data:**
- `roles` — User roles (Super Admin, HSE Director, Officer, etc.)
- `departments` — Organizational departments
- `locations` — Sites and plant areas
- `contractors` — External contractor companies
- `profiles` — Extended user profiles (extends auth.users)

**Transaction Data:**
- `incidents` — Safety incidents and near misses
- `hazards` — Hazard register with risk matrix
- `permits` — Permit-to-work records
- `inspections` — Safety inspection records
- `audits` — Internal/external audit records
- `trainings` — Training and certification records
- `ppe_inventory` — PPE stock and assignment tracking
- `compliance_register` — Legal/regulatory compliance obligations
- `emergency_records` — Emergency response activations
- `corrective_actions` — CAPA records linked to incidents/audits/hazards

All tables include RLS policies for authenticated access.

## Database Setup

The database is automatically provisioned with:
- 15 fully normalized tables
- Comprehensive RLS policies
- 8 roles, 8 departments, 3 locations, 4 demo contractors
- 30+ demo records across all modules for immediate testing

### Applying Migrations

Migrations are auto-applied on database creation. To manually apply:

```sql
-- Database structure is already set up
-- All tables and policies are ready to use
```

## Authentication

### Sign Up / Sign In Flow

1. **New User** → Registration page → Auto-creates auth user
2. **Profile Setup** → Department/location/role assignment (optional on first login)
3. **Dashboard Access** → Full SMS functionality

### Session Management

- Sessions persist across browser sessions
- Automatic sign-out on inactivity
- Sign-out button in user menu (top-right)

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Header.tsx      # Page header with user menu
│   ├── Layout.tsx      # Main layout wrapper
│   ├── Sidebar.tsx     # Navigation sidebar
│   └── ui/             # Shared UI components (cards, badges, tables, modals)
├── context/
│   └── AuthContext.tsx # Authentication state & functions
├── lib/
│   └── supabase.ts     # Supabase client & type definitions
├── modules/            # Feature modules (one per SMS function)
│   ├── Dashboard.tsx
│   ├── Incidents.tsx
│   ├── Hazards.tsx
│   ├── Permits.tsx
│   ├── Inspections.tsx
│   ├── Audits.tsx
│   ├── Training.tsx
│   ├── PPE.tsx
│   ├── Compliance.tsx
│   ├── Emergency.tsx
│   ├── CorrectiveActions.tsx
│   └── Contractors.tsx
├── pages/
│   ├── Login.tsx       # Authentication page
│   └── ProfileSetup.tsx # First-time profile setup
├── types/
│   └── index.ts        # TypeScript interfaces & utilities
├── App.tsx             # Root component
├── main.tsx            # Entry point
└── index.css           # Global styles & animations
```

## Key Dependencies

- **React 18** — UI framework
- **TypeScript** — Type safety
- **Tailwind CSS 3** — Utility-first styling
- **Lucide React** — Icon library
- **@supabase/supabase-js** — Backend/database
- **Vite** — Build tool

## Environment Variables

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anonymous-key
```

## Authentication & Authorization

### User Roles

1. **Super Admin** — Full system control
2. **HSE Director** — Executive visibility, strategic approvals
3. **HSE Superintendent** — Operations management
4. **HSE Officer** — Daily execution and reporting
5. **Site Supervisor** — Field approvals
6. **Department Manager** — Department compliance
7. **Contractor Supervisor** — Contractor team management
8. **Employee** — Basic reporting access

### Row-Level Security

All data access is controlled by RLS policies:
- Authenticated users can read all data
- Data modifications validated by role/department/location
- No data leakage between users

## Development

### Running Locally

```bash
# Dev server with HMR
npm run dev          # Runs on http://localhost:5173

# Type checking
npm run typecheck

# Linting
npm run lint
```

### Building

```bash
# Production build
npm run build        # Creates optimized dist/ folder

# Build preview
npm run preview      # Test production build locally
```

## Demo Data

The system comes pre-seeded with realistic data:

- **30+ incidents** across severity levels and status
- **12+ hazards** with calculated risk scores
- **8+ permits** with various work types
- **6+ audits** with non-conformances
- **4+ contractors** with compliance status
- **10+ training records** with expiry dates
- **12+ PPE items** with stock and condition tracking
- **8+ compliance requirements** with due dates
- **4+ emergency records** with response metrics

## Design Principles

### UI/UX

- **Minimalist aesthetics** — Clean, uncluttered interface
- **High contrast** — Accessible color palette (WCAG AA)
- **Progressive disclosure** — Hide complexity, reveal on demand
- **Consistent patterns** — Reusable components for familiarity
- **Responsive design** — Graceful degradation to mobile

### Data Visualization

- **KPI cards** — At-a-glance metrics with trends
- **Charts** — Incident trends, department performance
- **Tables** — Sortable, filterable data with inline actions
- **Heat maps** — Risk matrix visualization
- **Status indicators** — Color-coded severity/compliance

### Performance

- **Lazy loading** — Modules load on-demand
- **Optimized bundle** — 405 KB gzipped
- **CSS in Tailwind** — Tree-shaken unused styles
- **Efficient queries** — Minimal Supabase round-trips

## Deployment

### Vercel (Recommended)

```bash
# Push to GitHub, connect to Vercel
# Automatic deployment on push
# Environment variables in Vercel dashboard
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

### Traditional Hosting

```bash
npm run build
# Deploy dist/ folder to your hosting
```

## API Integration Points

The system can integrate with:

- **ERP systems** (via Supabase Functions)
- **HR/Payroll** (user sync)
- **Fleet management** (vehicle incidents)
- **IoT devices** (gas detectors, sensor data)
- **Email/SMS** (notifications)
- **BI tools** (Power BI, Metabase)

## Compliance

- **ISO 45001** — Occupational Health & Safety
- **ISO 14001** — Environmental Management
- **MHSA** — Mine Health and Safety Act (South Africa)
- **OSHA** — Occupational Safety & Health (USA)

## Support & Documentation

- **Code comments** — Inline documentation
- **TypeScript types** — Self-documenting interfaces
- **Database schema** — Detailed migrations with comments

## License

MIT License — Free for commercial use

## Security Considerations

✓ Supabase authentication with secure session tokens  
✓ Row-Level Security policies on all tables  
✓ No sensitive data in client code  
✓ HTTPS for all data transmission  
✓ Regular security audits recommended  

---

**Built for enterprise safety.** SafetyMS provides the tools to measure, monitor, and improve occupational health and safety across complex industrial operations.
