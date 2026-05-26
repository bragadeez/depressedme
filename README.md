# 🧠 DepressedMe — Digital Well-being & Mental Health Platform

DepressedMe is a modern, high-fidelity web application engineered to predict and assess the relationship between internet addiction, depression, and anxiety levels. 

By coupling a **React (Vite) SPA frontend** with a **Python Flask REST API backend**, the application runs predictive machine learning models (`AnxietyModel` and `DepressionModel`) and logs clinical assessments securely into a relational database.

---

## 🚀 Key Features

- ⚡ **Quick ML Predictor**: Choose between Anxiety or Depression classifiers. Submit your internet addiction and secondary mental states to get an immediate prediction from the trained scikit-learn models.
- 📋 **In-Depth Well-being Assessment**: A step-by-step 35-question digital wizard scoring:
  - **Internet Addiction Scale (20 questions)**
  - **Depression Severity Scale (8 questions)**
  - **Anxiety Severity Scale (7 questions)**
- 📊 **Visual Analytics Dashboard**: Displays immediate, color-coded diagnostic scores mapped against standardized clinical thresholds.
- 🗄️ **Assessment Logs History**: Review past scores securely synced from your local SQLite/MySQL datastore.
- 🎨 **Premium Glassmorphic UI**: Built completely using custom Vanilla CSS featuring premium dark layouts, responsive design, and smooth micro-animations.

---

## 🛠️ Architecture Overview

```
DepressedMe/
├── backend/
│   ├── app.py                  # Flask REST API Server
│   ├── models.py               # SQLAlchemy Database Models
│   ├── requirements.txt        # Python Packages Configuration
│   ├── AnxietyModel            # Trained Anxiety Classifier (Pickle)
│   └── DepressionModel         # Trained Depression Classifier (Pickle)
├── frontend/
│   ├── src/                    # React SPA Application Source
│   │   ├── App.jsx             # React Core Pages & Controller
│   │   ├── App.css             # Page Component Custom Styling
│   │   └── index.css           # Global Theme & Token Design System
│   ├── index.html              # SEO Metas & Entry point
│   ├── package.json            # Node Dependencies
│   └── vite.config.js          # Vite Bundler Settings
├── run_dev.bat                 # One-click Windows Startup Script
└── .gitignore                  # Git Ignore Rules
```

---

## 📦 Local Setup & Execution

### Windows (One-Click Start)
Simply double-click the `run_dev.bat` script in the root directory. This will automatically start the Flask backend API server and the Vite development server in two separate command windows.

### One-Time Setup

Before running the application manually for the first time, you must install the dependencies:

#### 1. Setup Backend environment
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

#### 2. Setup Frontend packages
```bash
cd frontend
npm install
```

---

### Manual Running Guide (Alternative to .bat)

To launch the servers manually after setup, open **two separate terminal windows** and execute:

#### Terminal 1: Run Backend API
```bash
cd backend
.venv\Scripts\activate
python app.py
```
*The backend API will run on `http://localhost:5000` (automatically database-mapped to `backend/depressedme.db`).*

#### Terminal 2: Run Frontend Client
```bash
cd frontend
npm run dev
```
*The React client will spin up on `http://localhost:5173`. Open your browser and explore!*

---

## 🗄️ Database Configurations

By default, the backend runs on **SQLite** to ensure a zero-configuration developer experience. To switch the database backend to **MySQL** (as configured in the legacy application), set the following environment variables:

```env
USE_MYSQL=true
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=admin
DB_NAME=internshipwebsitedb
```

---

## 🌐 Web Hosting Guide

To host this application in a production environment, follow the structured plan below:

### Option 1: Decoupled Deployments (Recommended)

#### Frontend (Static Hosting)
1. Build the production bundle:
   ```bash
   cd frontend
   npm run build
   ```
2. Deploy the resulting `frontend/dist/` folder to **Vercel**, **Netlify**, or **GitHub Pages** (free static hosting).

#### Backend (Cloud Service)
1. Deploy the `backend/` directory to **Render**, **Railway**, or **Heroku**.
2. Configure your environment variables on the hosting platform (e.g., `PYTHON_VERSION=3.10` or `3.11` to ensure package compatibility).
3. Connect a hosted database instance (e.g., Render PostgreSQL, Railway MySQL, or Supabase).

### Option 2: Unified Server Deployment
1. Build the frontend: `npm run build`.
2. Configure Flask in `backend/app.py` to serve the static build folder:
   ```python
   app = Flask(__name__, static_folder='../frontend/dist', static_url_path='/')
   @app.route('/')
   def index():
       return app.send_static_file('index.html')
   ```
3. Deploy the entire project folder to a cloud server instance (e.g., AWS EC2 or DigitalOcean Droplet) and run the Flask app via Gunicorn.
