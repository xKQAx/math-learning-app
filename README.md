# Math Learning App

## Overview
The Math Learning App is an interactive web application designed to help first-grade students learn basic arithmetic skills, specifically focusing on simple addition and subtraction. The application incorporates engaging activities, visual aids, and interactive features to enhance the learning experience.

## Features
- **Home Page**: Introduction to the app and navigation to different sections.
- **Progress and challenges**: First-time activity completions award points. At 2 and 6 points, learners unlock new Mesa de fichas rounds with numbers up to 15 and 20, and can save a badge for each challenge they beat.
- **Mesa de fichas**: Six short addition and subtraction problems with movable counters and stars for first-try answers.
- **Number Friends**: A fun, engaging feature that helps children learn numbers through games.
- **Subtraction Exercises**: Focused practice on subtraction problems, particularly with the number 5.
- **Differences Between Numbers**: Exercises that help children understand the concept of differences.

## Technologies Used
- **Frontend**: HTML, CSS, browser JavaScript, and EJS templates.
- **Backend**: Node.js with Express for server-side logic and API management.
- **Storage**: Local browser storage in guest mode, or MongoDB for accounts, sessions, and synced progress.

## Project Structure
```
math-learning-app
├── public
│   ├── css
│   │   └── styles.css
│   ├── js
│   │   └── practice.js
│   └── assets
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
│   │   ├── home.ejs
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
4. Start the app in guest mode without environment variables:
   ```powershell
   npm start
   ```
5. Open your browser and go to `http://localhost:3000` to access the application.

### Enable accounts and synced progress

Set both `MONGODB_URI` and `SESSION_SECRET` to enable accounts. `MONGODB_URI` comes from a real MongoDB deployment. Generate a random session secret and keep it private and stable across restarts. Example for a MongoDB server already running on your computer:

   ```powershell
   $env:MONGODB_URI = 'mongodb://127.0.0.1:27017/math-learning'
   $env:SESSION_SECRET = node -p "require('node:crypto').randomBytes(32).toString('hex')"
   npm start
   ```

`PORT` defaults to `3000`. For other HTTPS deployments behind a reverse proxy, set `TRUST_PROXY` to the trusted proxy IP address or subnet so Express can set the secure session cookie.

### Deploy on Vercel

Import the repository with its root directory set to the repository root. The checked-in `vercel.json` selects Express and includes the EJS templates in the function. Vercel serves assets from `public/`.

Guest mode works without environment variables and saves progress in the current browser. To enable accounts, add both variables in the Vercel project settings and redeploy:

- `MONGODB_URI`: a MongoDB connection string that your Vercel deployment can reach
- `SESSION_SECRET`: the output of `node -p "require('node:crypto').randomBytes(32).toString('hex')"`

## Contribution
Contributions are welcome! Please feel free to submit a pull request or open an issue for any suggestions or improvements.

## License
This project is licensed under the MIT License. See the LICENSE file for more details.
