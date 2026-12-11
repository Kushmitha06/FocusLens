
<div align="center">

# FocusLens

### Find your focus. Make every minute count.

A full-stack study productivity and focus tracking web
application designed to help students understand their
distractions, develop better study habits and make
every study session meaningful.

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=white)
![Python](https://img.shields.io/badge/Python-Backend-3776AB?logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-REST_API-000000?logo=flask)
![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1?logo=mysql&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Build_Tool-646CFF?logo=vite&logoColor=white)
![HCI](https://img.shields.io/badge/HCI-User_Centered_Design-7655D6)

</div>

---

## Overview

FocusLens is a student-centered productivity application
that combines study session management, distraction
tracking, visual analytics and personalized insights
within a single interactive platform.

Unlike conventional study timers, FocusLens helps students
understand not only how long they study but also what
interrupts their concentration.

The project demonstrates the practical application of
Human-Computer Interaction principles alongside
full-stack web development.

## Application Preview

![FocusLens Dashboard](documentation/screenshots/03_Dashboard_Light.png)

## Key Features

| Feature | Description |
|---|---|
| Authentication | User registration, login and personalized accounts |
| Focus Timer | Customizable study sessions with pause and resume controls |
| Distraction Tracking | Record interruptions and their duration |
| Focus Score | Calculate the percentage of focused study time |
| Session Summary | Detailed feedback after completing a study session |
| Analytics | Interactive charts and subject-wise performance |
| Personalized Insights | Rule-based recommendations using distraction patterns |
| Weekly Goals | Set focused study targets and monitor progress |
| Study History | Search and review completed sessions |
| Dark Mode | Switch between light and dark themes |
| Immersive Mode | Minimize unnecessary interface elements |
| Responsive Design | Adapt the interface to different screen sizes |
| Data Persistence | Store completed sessions and goals in MySQL |

## Screenshots

### Authentication

| Registration | Login |
|---|---|
| ![Registration](documentation/screenshots/01_Registration.png) | ![Login](documentation/screenshots/02_Login.png) |

### Light and Dark Modes

| Light Mode | Dark Mode |
|---|---|
| ![Light](documentation/screenshots/03_Dashboard_Light.png) | ![Dark](documentation/screenshots/04_Dashboard_Dark.png) |

### Study Session Management

| Session Setup | Live Focus Timer |
|---|---|
| ![Setup](documentation/screenshots/05_Focus_Room.png) | ![Timer](documentation/screenshots/06_Live_Timer.png) |

### Distraction Tracking and Immersive Mode

| Distraction Tracking | Immersive Mode |
|---|---|
| ![Distractions](documentation/screenshots/07_Distraction_Tracking.png) | ![Immersive](documentation/screenshots/08_Immersive_Mode.png) |

### Intelligent Session Insights

![Session Summary](documentation/screenshots/09_Session_Summary.png)

### Analytics

![Analytics](documentation/screenshots/10_Analytics.png)

### Goals and Study History

| Weekly Goals | Study History |
|---|---|
| ![Goals](documentation/screenshots/11_Weekly_Goals.png) | ![History](documentation/screenshots/12_Study_History.png) |

### Responsive Interface

<img src="documentation/screenshots/14_Mobile_Interface.png" width="650" alt="Responsive interface preview">

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML5, CSS3 |
| Backend | Python, Flask |
| Database | MySQL |
| Data Visualization | Chart.js |
| Icons | Lucide React |
| Build Tool | Vite |
| Version Control | Git and GitHub |
| Architecture | Client-server architecture and REST APIs |

## System Architecture

```mermaid
flowchart TD
    A[Student] <--> B[React Frontend]
    B <-->|REST API / JSON| C[Flask Backend]
    C <-->|SQL Queries| D[(MySQL Database)]
    B <--> E[Browser Local Storage]
```

The React frontend handles user interactions, timer
management and visualization.

The Flask backend handles authentication, request
validation, session processing and database operations.

MySQL stores user accounts, completed study sessions,
distraction records and weekly goals.

Browser local storage preserves active session information
and interface preferences.

## Application Workflow

```mermaid
flowchart TD
    A[Login or Register] --> B[Dashboard]
    B --> C[Create Study Session]
    C --> D[Start Focus Timer]
    D --> E{Distraction occurs?}
    E -->|Yes| F[Record Distraction]
    F --> G[Return to Focus]
    G --> D
    E -->|No| H{End Session?}
    H -->|No| D
    H -->|Yes| I[Save Session]
    I --> J[View Session Summary]
    J --> K[Analyze Study Performance]
    K --> L[Set Weekly Goals]
```

## Focus Score Calculation

The focus score measures the proportion of active
study time spent focusing.

**Focus Score = (Focused Time / Total Active Study Time) × 100**

For example:

- Total active study time: 60 minutes
- Distraction time: 7 minutes
- Focused time: 53 minutes
- Focus score: 88.3%

Paused time is excluded from the calculation.

The focus score is a self-reported productivity
indicator, not a scientific measurement of attention.

## Database Design

```mermaid
erDiagram
    USERS ||--o{ STUDY_SESSIONS : completes
    USERS ||--o| WEEKLY_GOALS : sets
    STUDY_SESSIONS ||--o{ DISTRACTIONS : contains
```

| Table | Purpose |
|---|---|
| users | Stores user accounts and password hashes |
| study_sessions | Stores completed study sessions |
| distractions | Stores distraction categories and durations |
| weekly_goals | Stores individual weekly study targets |

## HCI Principles

FocusLens incorporates the following Human-Computer
Interaction principles:

- **Visibility of system status:** Live timer and session indicators.
- **User control and freedom:** Pause, resume and end sessions.
- **Recognition rather than recall:** Predefined distraction categories.
- **Consistency:** Uniform navigation and visual elements.
- **Immediate feedback:** Focus scores and session summaries.
- **Error prevention:** Input validation and confirmation messages.
- **Cognitive load reduction:** Minimalist and immersive interfaces.
- **Accessibility:** Keyboard focus indicators, theme preferences and responsive layouts.

## Project Structure

```text
FocusLens/
├── backend/
│   ├── app.py
│   └── requirements.txt
├── database/
│   └── schema.sql
├── documentation/
│   └── screenshots/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── utils/
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- Python 3
- MySQL Server
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Kushmitha06/FocusLens.git
cd FocusLens
```

Access permission is required while the repository
is private.

### 2. Database Setup

Start MySQL and create the database:

```sql
CREATE DATABASE IF NOT EXISTS focuslens;
```

From the project root, initialize the database schema:

```bash
mysql -u root -p focuslens < database/schema.sql
```


### Environment Configuration

Copy the provided environment template on a fresh installation:

```bash
cp backend/.env.example backend/.env
```

Open `backend/.env` and configure the following variables:

| Variable | Description |
|---|---|
| DB_HOST | MySQL server hostname |
| DB_USER | MySQL username |
| DB_PASSWORD | MySQL password |
| DB_NAME | Database name (focuslens) |
| SECRET_KEY | Flask application secret |

Generate a secure secret key using:

```bash
python3 -c "import secrets; print(secrets.token_hex(32))"
```

Use the generated value for SECRET_KEY in your local .env file.

Never commit your actual .env file to version control.


### 3. Backend Setup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python app.py
```

Backend: http://127.0.0.1:5001

### 4. Frontend Setup

Open a separate terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

### 5. Access the Application

Open the frontend URL in your browser, create an
account and begin your first focus session.

## Privacy and Security

- Passwords are stored as hashes.
- Study records are associated with individual user accounts.
- Database credentials are excluded from version control.
- Distractions are recorded voluntarily by the user.
- No webcam monitoring or facial recognition is used.
- The current implementation is intended for local development.

## Current Limitations

- Distraction tracking depends on user input.
- Recommendations are rule-based rather than AI-generated.
- Focus scores do not objectively measure concentration.
- Production deployment has not yet been implemented.

## Future Enhancements

- Advanced productivity trend analysis
- Optional intelligent distraction detection
- Calendar integration
- Study reminders and notifications
- Exportable productivity reports
- Cloud deployment
- Dedicated mobile application

## Developer

**Kushmitha Kondapalli**

B.Tech | Amity University Bengaluru

Academic Project — Human-Computer Interaction

[GitHub Profile](https://github.com/Kushmitha06)

---

<div align="center">

**Progress, not perfection.**

Small steps create powerful habits.

Built with a focus on usability and meaningful interaction.

</div>
