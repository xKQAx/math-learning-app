# Math Learning App

## Overview
The Math Learning App is an interactive web application designed to help first-grade students learn basic arithmetic skills, specifically focusing on simple addition and subtraction. The application incorporates engaging activities, visual aids, and interactive features to enhance the learning experience.

## Features
- **Home Page**: Introduction to the app and navigation to different sections.
- **Progress Tracking**: Allows users to view their learning progress and achievements.
- **Practice Exercises**: Interactive math problems for addition and subtraction.
- **Number Friends**: A fun, engaging feature that helps children learn numbers through games.
- **Subtraction Exercises**: Focused practice on subtraction problems, particularly with the number 5.
- **Differences Between Numbers**: Exercises that help children understand the concept of differences.

## Technologies Used
- **Frontend**: HTML, CSS, browser JavaScript, and EJS templates.
- **Backend**: Node.js with Express for server-side logic and API management.
- **Database**: MongoDB for users, sessions, and progress.
- **Libraries**: p5.js and GSAP for interactive exercises and animations.

## Project Structure
```
math-learning-app
├── public
│   ├── css
│   │   └── styles.css
│   ├── js
│   │   └── practice.js
│   ├── images
│   └── index.html
├── src
│   ├── controllers
│   │   ├── homeController.js
│   │   ├── progressController.js
│   │   ├── practiceController.js
│   │   ├── numberFriendsController.js
│   │   ├── subtractionController.js
│   │   └── differencesController.js
│   ├── models
│   │   ├── userModel.js
│   │   └── progressModel.js
│   ├── views
│   │   ├── loggedHome.ejs
│   │   ├── progress.ejs
│   │   ├── practice.ejs
│   │   ├── numberFriends.ejs
│   │   ├── subtraction.ejs
│   │   └── differences.ejs
├── app.js
├── package.json
└── .gitignore
```

## Setup Instructions
1. Clone the repository:
   ```
   git clone https://github.com/xKQAx/math-learning-app.git
   ```
2. Navigate to the project directory:
   ```
   cd math-learning-app
   ```
3. With Node.js 22 or 24+, install dependencies:
   ```
   npm ci
   ```
4. Start or connect to an existing MongoDB server, then set `MONGODB_URI` and `SESSION_SECRET`. For local MongoDB in PowerShell:
   ```powershell
   $env:MONGODB_URI = 'mongodb://127.0.0.1:27017/math-learning'
   $env:SESSION_SECRET = node -p "require('node:crypto').randomBytes(32).toString('hex')"
   npm start
   ```
5. Open your browser and go to `http://localhost:3000` to access the application.

`PORT` defaults to `3000`. For an HTTPS deployment behind a reverse proxy, set `TRUST_PROXY` to the trusted proxy IP address or subnet so Express can set the secure session cookie. Keep `SESSION_SECRET` stable across restarts in production.

## Contribution
Contributions are welcome! Please feel free to submit a pull request or open an issue for any suggestions or improvements.

## License
This project is licensed under the MIT License. See the LICENSE file for more details.
