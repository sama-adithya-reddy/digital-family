# Digital Family — Version 1.0

> *"Your family is more than names. It's a story that connects generations."*

Digital Family is a modern, collaborative consumer web platform that helps people map their family lineages, discover how relatives are connected through graph traversal, and collaboratively build verified, private generational networks.

---

## 🌟 What Was Built

A full-stack, modular-monolith web application comprising:

1. **Brand & Public Landing Page**:
   - Emotional consumer storytelling focused on preserving fading memories and stories.
   - Interactive family tree preview widget.
   - Core problem statement, 6-pillar solution breakdown, 4-step walkthrough, V1 capabilities matrix, and multi-version roadmap (V1–Future).
2. **Authentication & Multi-Step Verification**:
   - Multi-step Sign Up (Name/Phone ➔ OTP Verification ➔ Email/Password/Confirm ➔ Welcome onboarding).
   - Development-mode OTP simulator with expiration, attempt limiter, and resend cooldown.
   - Secure password hashing using `bcryptjs` and session tokens using `jsonwebtoken`.
   - Login with email or phone + password, password reset flow, and one-click demo presets.
3. **Personalized Heritage Dashboard**:
   - Dynamic greeting and overview metrics (Generations, Members, Verified Links, Pending Requests).
   - Welcoming empty state for first-time users.
   - Quick action shortcuts and interactive canvas launcher.
   - In-app notification center and real-time incoming connection requests cards.
4. **Interactive Family Tree Canvas (React Flow)**:
   - Dynamic generational layout algorithm with coordinates calculated by generational distance.
   - Distinct visual state badges: **Verified Connection** (shield badge), **Pending Request** (clock badge), and **In Memoriam / Historic Record** (leaf badge).
   - Custom styled generational nodes, color-coded relational links (`PARENT_OF`, `SPOUSE_OF`, `SIBLING_OF`).
   - Smooth pan, zoom, fit-to-screen controls, MiniMap, and in-canvas search/highlight filter.
5. **Family Member Profile Panel & Management**:
   - Node inspection panel showing living/deceased status, birth record, biography, and verification badge.
   - "Add Relative Directly Here" action (pre-anchored).
   - Profile editing and member removal (permission protected).
6. **Relationship Engine (Graph BFS Traversal)**:
   - Full graph representation of family nodes and reciprocal relationships.
   - Automated Breadth-First Search (BFS) finding the shortest path between any two members.
   - Natural language path interpreter outputting descriptions like *"Grandfather (Father's Father)"*, *"Cousin"*, or *"Connected through Arthur Vance across 3 generations"*.
7. **Mutual Connection Request System**:
   - Registered account search with privacy protection (masked phone numbers).
   - Relationship connection request dispatch, acceptance, rejection, and cancellation.
   - Dynamic tree synchronization on mutual acceptance with verified badge updates and collaborator permissions.
8. **Privacy, Permissions & Account Control**:
   - Private family tree by default with role-based access checks (`OWNER`, `COLLABORATOR`, `VIEWER`).
   - Complete account and data deletion capability.

---

## 🏗️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 5, JavaScript (JSX), Tailwind CSS, React Flow (`@xyflow/react`), Lucide React, React Router 6 |
| **Backend** | Node.js, Express.js (REST API, Modular Monolith) |
| **Database** | Prisma ORM, SQLite (`dev.db` for instant zero-dependency local dev), MySQL ready (`mysql://`) |
| **Security** | bcryptjs, jsonwebtoken, CORS, parameterized relational queries |

---

## 📁 Project Structure

```text
StartUp/
├── package.json               # Root scripts runner
├── README.md                  # Complete documentation
│
├── server/                    # Modular Monolith Backend
│   ├── .env                   # Active environment variables (SQLite default)
│   ├── .env.example           # Configuration template (MySQL & SQLite options)
│   ├── package.json           # Backend dependencies and scripts
│   ├── test-full-suite.js     # Automated end-to-end integration test suite
│   ├── prisma/
│   │   ├── schema.prisma      # Relational schema (User, Profile, Tree, Member, Relationship, ConnectionRequest, Notification, OTP)
│   │   └── dev.db             # Local SQLite database file
│   └── src/
│       ├── index.js           # Express app entry & middleware mounting
│       ├── database/
│       │   ├── prisma.js      # Prisma Client singleton
│       │   └── seed.js        # 4-generation seed script with demo accounts
│       ├── middleware/
│       │   ├── auth.js        # JWT authentication & session extraction
│       │   ├── permissions.js # Tree ownership & collaborator permission guard
│       │   └── errorHandler.js# Central error handler
│       ├── services/
│       │   ├── authService.js         # Signup, OTP generation, login, reset
│       │   ├── treeService.js         # Tree CRUD, member layout generator
│       │   ├── relationshipEngine.js  # Graph BFS traversal & path describer
│       │   ├── connectionService.js   # Privacy search & connection workflows
│       │   └── notificationService.js # In-app notifications
│       ├── controllers/       # HTTP request handlers
│       └── routes/            # Express router modules
│
└── client/                    # Vite + React Frontend
    ├── index.html             # HTML entry with Google Fonts (Playfair & Inter)
    ├── vite.config.js         # Vite configuration
    ├── tailwind.config.js     # Warm cream/forest design system theme
    ├── postcss.config.js
    ├── package.json           # Frontend dependencies
    └── src/
        ├── main.jsx           # React DOM root
        ├── App.jsx            # React Router, protected routes, providers
        ├── index.css          # Tailwind & React Flow custom styles
        ├── context/
        │   └── AuthContext.jsx# Authentication & notification state store
        ├── services/
        │   └── api.js         # REST API client with bearer token injection
        ├── components/
        │   ├── common/        # Navbar, Footer, Modal, Badges
        │   └── tree/          # FamilyNode, AddMemberModal, MemberProfileModal
        └── pages/             # LandingPage, LoginPage, SignupPage, DashboardPage,
                               # FamilyTreePage, ConnectionRequestsPage, SearchMembersPage,
                               # NotificationsPage, ProfileSettingsPage, ForgotPasswordPage
```

---

## 🚀 How to Run the Application

### Prerequisites
- Node.js (v18+ or v20+)
- npm

### 1. Database Setup & Seeding (Pre-configured)
The backend is already configured with Prisma and SQLite for zero-configuration, instant execution.

To re-seed or reset demo data at any time:
```powershell
cd server
npm run db:seed
```

### 2. Starting the Backend API Server
In a terminal window:
```powershell
cd server
npm run dev
```
*The API will start at:* `http://localhost:5000`  
*Health Check:* `http://localhost:5000/api/health`

### 3. Starting the Frontend Web App
In a second terminal window:
```powershell
cd client
npm run dev
```
*The web app will open at:* `http://localhost:5173`

---

## 🐬 Running with MySQL (Production Setup)

To switch the database engine from SQLite to MySQL:

1. In `server/prisma/schema.prisma`, update the datasource provider:
   ```prisma
   datasource db {
     provider = "mysql"
     url      = env("DATABASE_URL")
   }
   ```
2. In `server/.env`, set your MySQL connection string:
   ```env
   DATABASE_URL="mysql://your_mysql_user:your_password@localhost:3306/digital_family"
   ```
3. Create the database in MySQL and sync the schema:
   ```powershell
   cd server
   npx prisma db push
   npm run db:seed
   ```

---

## 🔑 Demo Credentials

Three pre-seeded user accounts are ready for testing:

| Role | Name | Email | Password | Phone |
|---|---|---|---|---|
| **Tree Owner** | Eleanor Vance | `eleanor@digitalfamily.com` | `password123` | `+1234567890` |
| **Connected Brother (Verified)** | Julian Vance | `julian@digitalfamily.com` | `password123` | `+1234567891` |
| **Cousin (Pending Request)** | Clara Sterling | `clara@digitalfamily.com` | `password123` | `+1234567892` |

> 💡 **Quick Tip:** The login page includes **"One-Click Demo Account"** buttons for Eleanor, Julian, and Clara to allow instant switching between accounts.

---

## 🧪 Automated Testing

An end-to-end integration test script is included to test all 15 core API flows:
```powershell
cd server
node test-full-suite.js
```

---

## ⚙️ Development vs. External Services

- **SMS OTP Delivery**: Currently operating via a simulated development OTP banner and server console log. Ready for integration with Twilio, AWS SNS, or Firebase SMS by providing credentials in `server/src/services/authService.js`.
- **Media Storage**: Member photos accept direct URLs (Unsplash presets included). Ready for integration with AWS S3, Cloudinary, or Uploadthing.
