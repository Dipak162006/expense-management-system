# Apex: Premium Full-Stack Expense Management & Analytics SaaS

Apex is a state-of-the-art, secure, and fully responsive financial management system. Built upon a decoupled **React 19 SPA frontend** (powered by Vite, Tailwind CSS, Recharts, and Framer Motion) and a **PHP 8 REST API backend** (using secure PDO prepared statements, JWT token validation, and CORS mappings), Apex delivers modern SaaS-like analytics and budgeting controls.

---

## 🚀 Key Features

* **SaaS Dashboard Hub:** Real-time counters displaying aggregate net worth, monthly income streams, monthly spending flows, and dynamic savings rates.
* **Interactive Graphs (Recharts):** 6-month historical area timelines showing cash flow cycles, and category-wise donut/bar charts dividing expenses and income.
* **Advanced Ledgers:** Individual CRUD registers for incomes and expenses, supporting search indexing, paginations, and complex filters.
* **Stateless Security (JWT):** Token-based authentication securing private API endpoints. JWTs carry expiration parameters and trigger automated lockouts on client sessions.
* **Secure File Capturing:** Multipart form uploads allow capturing and saving receipt files (PDF/PNG/JPG) safely inside the storage directories.
* **Precise Budgets & Overspending Alerts:** Set monthly budgets per category. If dynamic spending exceeds limits, the system triggers live notifications and budget banners.
* **Contribution Savings Goals:** Establish savings targets (Dream Home, Travel fund) and contribute deposits, accompanied by congratulations alerts when milestones are reached.
* **Global Theme Switching:** Persisted dark and light modes with CSS variables and transition animations.
* **High-Performance Exports:** Download full statements in PDF format (via jsPDF with custom statement designs) or standard Excel spreadsheets (via SheetJS).
* **IP-tracked Security Logs:** scrolling logs in settings showing login timestamps, actions (updates, additions), and REMOTE_ADDR IP addresses for security auditing.

---

## 🏗 Project Architecture

```
expense-management-system/
│
├── backend/                        # PHP REST API Backend
│   ├── api/
│   │   ├── auth/                   # Register, login, OTP recovery, password resets
│   │   ├── expenses/               # Expense CRUD operations
│   │   ├── income/                 # Income CRUD operations
│   │   ├── budgets/                # Budget setups and tracking
│   │   ├── goals/                  # Savings milestones
│   │   ├── analytics/              # Aggregated dashboard counters & trend charts
│   │   ├── notifications/          # System alerts and warnings
│   │   └── profile/                # Profile credentials and activity logs
│   ├── config/
│   │   ├── db.php                  # Secure PDO Connection
│   │   ├── jwt.php                 # Self-contained JWT sign/verify
│   │   ├── mail.php                # Email dispatcher (PHPMailer support)
│   │   └── cors.php                # CORS origin configurations
│   ├── middleware/
│   │   └── auth.php                # JWT extraction and authorization checks
│   ├── database/
│   │   └── expense_management.sql  # Complete schema, indexing, and seed data
│   └── uploads/                    # Secure directory for receipt attachments
│
├── frontend/                       # Vite + React SPA Frontend
│   ├── src/
│   │   ├── assets/                 # SVGs and images
│   │   ├── components/             # Reusable UI (Sidebar, Navbar, Modals, Loader)
│   │   ├── context/                # Theme and Authentication providers
│   │   ├── layouts/                # Protected frame viewport (AppLayout)
│   │   ├── pages/                  # Dashboard, Registers, Budgets, Reports, etc.
│   │   ├── services/               # Axios central API client (api.js)
│   │   ├── App.jsx                 # Routing definitions (react-router-dom)
│   │   └── main.jsx                # DOM renderer & stylesheet importer
│   ├── tailwind.config.js          # Theme overrides & custom glassmorphism styles
│   └── postcss.config.js           # PostCSS configuration for Tailwind v4
│
└── README.md
```

---

## 🛠 Installation & Setup

### Prerequisites

1. **Local Server Environment:** Install **XAMPP**, **WAMP**, or **Laragon** (configured with Apache, PHP 8+, and MySQL).
2. **Package Managers:** Install **Node.js (v18+)** and **npm** for the React application.

---

### Step 1: Database Setup

1. Launch your MySQL server via XAMPP Control Panel.
2. Open your database administration dashboard (typically `http://localhost/phpmyadmin`).
3. Create a new database named `expance_db`.
4. Import the SQL schema file located at:
   `c:\xampp\htdocs\projects\expance management\backend\database\expense_management.sql`.
   *This will initialize all required tables (users, categories, budgets, etc.) and pre-seed core categories with colors.*

---

### Step 2: Backend Configuration

The API endpoints default to standard relative routing. The database config uses standard credentials:
* **Host:** `localhost`
* **Username:** `root`
* **Password:** (blank)
* **Database:** `expance_db`

To adjust database credentials, edit [backend/config/db.php](file:///c:/xampp/htdocs/projects/expance%20management/backend/config/db.php).

*Ensure the Apache server document root covers `c:\xampp\htdocs\projects\` or symlink it so that endpoints resolve at `http://localhost/projects/expance%20management/backend/api/`.*

---

### Step 3: Frontend Setup & Launch

1. Open your terminal at `c:\xampp\htdocs\projects\expance management\frontend`.
2. Install the node packages:
   ```bash
   npm install
   ```
3. Boot the local development server:
   ```bash
   npm run dev
   ```
4. Access the React application inside your browser at `http://localhost:5173`.

---

## 🔒 Security Measures

* **SQL Injection Prevention:** 100% of SQL calls use PHP Data Objects (PDO) with strict input parameters binding, eliminating query string interpolation.
* **Password Security:** Passwords are cryptographically hashed using **BCRYPT** algorithms (`PASSWORD_BCRYPT`). Legacies are auto-upgraded upon login.
* **Stateless JWT Checks:** Private routes verify bearer signatures before parsing. Expirations protect against session hijackings.
* **Secure Receipt Directory:** Uploads validate file extensions (`.jpg`, `.jpeg`, `.png`, `.pdf`) and randomize names using high-entropy hashes to prevent directory traversals.
* **Dynamic Budget Alerts:** Budget checks run during transaction additions. Breaches write notifications to the database and alert front-end clients immediately.

---

## 📊 Technologies Used

* **Frontend:** React 19, Vite, Tailwind CSS v4, Recharts, Framer Motion, Axios, React Router DOM v6, React Icons, React Hot Toast, jsPDF, SheetJS (xlsx), Date-fns.
* **Backend:** PHP 8, MySQL, PDO Prepared Statements, JWT.
