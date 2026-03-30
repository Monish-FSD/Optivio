# 📂 Optivio - Project Structure

Below is the complete architectural directory structure of your **Optivio Sales Intelligence & Analytics Platform**. I have categorized and explained what each folder and file does so that you can easily use this for your **Final Year Project Report**!

```text
Optivio/
│
├── 📄 index.html                # The main HTML entry point of the React app
├── 📄 package.json              # Contains project dependencies (React, Recharts, Framer Motion, etc.)
├── 📄 vite.config.js            # Configuration file for Vite (the build tool)
│
└── 📁 src/
    │
    ├── 📄 main.jsx              # The root React file that renders the App component into the DOM
    ├── 📄 App.jsx               # Main application layout, routing (BrowserRouter & Routes), and protected layouts
    ├── 📄 index.css             # GLOBAL DESIGN SYSTEM: Contains the "Deep Space" theme variables, animations, and CSS rules
    │
    ├── 📁 context/
    │   └── AuthContext.jsx      # Handles User Login/Logout state and persists sessions in `localStorage`
    │
    ├── 📁 data/
    │   └── mockData.js          # The Backend Simulation! All dummy data (sales, alerts, inventory) accessed by the frontend
    │
    ├── 📁 components/           # Reusable UI pieces used across multiple pages
    │   ├── Sidebar.jsx          # Left-side navigation bar with smooth Framer Motion layout animations
    │   └── Topbar.jsx           # Top header with Breadcrumbs, Notification toggle, and Dark/Light mode toggle
    │
    └── 📁 pages/                # Contains the 12 primary feature modules of the project
        ├── AdminPanel.jsx       # User management (Add, Delete users) exclusive to the Admin role
        ├── AlertSystem.jsx      # Live feed of threshold-based business alerts (e.g., Low stock, Sales drop)
        ├── AutomatedInsights.jsx# AI text-based insight generation derived dynamically from datasets
        ├── BusinessHealth.jsx   # Interactive animated gauge calculating overall health score out of 100
        ├── Chatbot.jsx          # NLP mock chat interface capable of rendering data tables as answers
        ├── CustomerAnalytics.jsx# Visualizes New vs Returning users, customer lifetime value, and purchase frequency
        ├── Dashboard.jsx        # "Smart Dashboard" - Core KPI views, Revenue charts, and Region-wise filtering
        ├── DemandForecasting.jsx# Shows predicted high vs low demand stock requirements
        ├── InventoryAnalytics.jsx# Searchable database of fast and slow moving stock items
        ├── LoginPage.jsx        # Stunning animated gateway handling user/admin authentication
        ├── SalesPrediction.jsx  # "ML Linear Regression" mockup showing actual vs predicted future sales
        ├── Settings.jsx         # MASSIVE multi-tab configuration page (Data export, UI changes, features toggles)
        └── WhatIfAnalysis.jsx   # A Simulation Sandbox (Elasticity modeling with sliders for price, discount, marketing)
```

## 🧠 Architectural Flow (How it Works)
1. **Entry Point** (`main.jsx`) grabs `<App />` and puts it on the screen.
2. **Routing Layer** (`App.jsx`) checks if the user is logged in via the **Authentication Layer** (`AuthContext.jsx`).
   - If not logged in, they are pushed to `LoginPage.jsx`.
   - If logged in, the `ProtectedLayout` renders the `Sidebar` + `Topbar` + the `Routes`.
3. **Data Layer**: Instead of directly calling a Python/Django backend right now, every `.jsx` file fetches its data structure from `mockData.js`. 
   - *(Note for Examiner: In a real-world scenario, you would easily replace the `mockData.js` imports with an API call like `fetch('/api/sales')`).*
4. **Presentation Layer**: Components in the `pages/` directory render the data using `recharts` for graphs and `framer-motion` for fluid screen transitions.

This structure strictly adheres to the modern **Component-Based Architecture (CBA)** pattern!
