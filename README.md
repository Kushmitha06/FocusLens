
# FocusLens
### Find your focus. Make every minute count.

## About the Project

FocusLens is a student-centered productivity and distraction
tracking web application developed as a Human-Computer
Interaction (HCI) project.

The application helps students monitor their study sessions,
identify distractions, understand their study habits and
improve their productivity through personalized insights.

FocusLens emphasizes simplicity, usability, accessibility
and user-centered design.

## Problem Statement

Students often struggle to maintain concentration while
studying due to distractions such as mobile phones,
social media, conversations and mind wandering.

Traditional study timers measure time but do not always
help students understand what interrupts their focus.

FocusLens addresses this problem through self-reported
distraction tracking and meaningful visual feedback.

## Objectives

- Help students manage study sessions effectively.
- Identify common distractions.
- Improve awareness of personal study habits.
- Reduce unnecessary cognitive load.
- Encourage consistent study routines.
- Provide an accessible and user-friendly interface.

## Features

- User registration and authentication
- Personalized student dashboard
- Customizable study timer
- Pause and resume functionality
- Real-time manual distraction tracking
- Focus score calculation
- Enhanced session summaries
- Personalized study recommendations
- Interactive analytics and charts
- Subject-wise performance analysis
- Weekly study goals
- Searchable study history
- Light and dark modes
- Immersive focus mode
- Responsive interface
- Persistent database storage

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- HTML and CSS
- Chart.js
- Lucide React

### Backend
- Python
- Flask
- REST APIs

### Database
- MySQL

### Development Tools
- Visual Studio Code
- Terminal
- Google Chrome

## HCI Principles Implemented

- User-Centered Design
- Visibility of System Status
- Consistency and Standards
- User Control and Freedom
- Immediate Feedback
- Error Prevention and Recovery
- Cognitive Load Reduction
- Accessibility and Flexibility

## System Architecture

User interacts with the React frontend.

The frontend communicates with the Flask backend
through REST APIs.

The Flask backend processes requests and stores
or retrieves information from the MySQL database.

## Focus Score Calculation

Focus Score (%) =
(Focused Time / Total Active Study Time) x 100

Paused time is excluded from the calculation.

The score is based on manually reported distractions
and is not an objective measurement of human attention.

## Database Tables

- users
- study_sessions
- distractions
- weekly_goals

## Project Structure

    FocusLens/
    |-- frontend/
    |-- backend/
    |-- database/
    |-- documentation/
    |   |-- screenshots/
    |-- README.md

## Running the Project

### Prerequisites

- Node.js and npm
- Python
- MySQL

### Database Setup

Create the focuslens database and initialize it using
the SQL statements in database/schema.sql.

Configure the backend environment variables with
the appropriate database credentials.

### Start the Backend

Open a terminal in the backend directory.

Activate the Python virtual environment, if applicable.

Run:

    python app.py

Backend URL: http://127.0.0.1:5001

### Start the Frontend

Open another terminal in the frontend directory.

Run:

    npm install
    npm run dev

Frontend URL: http://localhost:5173

## Screenshots

Application screenshots are available in:

documentation/screenshots/

## Limitations

- Distractions are manually recorded by the user.
- Focus scores depend on accurate user input.
- Recommendations are generated using rule-based logic.
- The current application runs in a local development
  environment.

## Future Enhancements

- Optional intelligent distraction detection
- Advanced productivity recommendations
- Study reminders and notifications
- Long-term productivity reports
- Cloud deployment
- Dedicated mobile application

## Conclusion

FocusLens demonstrates how Human-Computer Interaction
principles can be applied to develop a practical,
interactive and student-friendly productivity application.

It combines study management, distraction awareness and
visual feedback to encourage better study habits.

## Developer

Kushmitha
B.Tech
Amity University Bengaluru

Academic Project - Human-Computer Interaction

