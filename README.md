# FitConnect - Fitness Trainer Booking Website

Capstone project (frontend focus): a responsive platform to browse certified trainers,
view specialties and schedules, book sessions and see workout plans.

## Tech Stack
HTML5, CSS3 (Flexbox, Grid, animations), JavaScript (ES6+), mobile-first responsive design.

## Features
- Sticky navbar with mobile hamburger menu and active link highlighting
- Hero section with gradient overlay and call-to-action buttons
- 6 trainer cards with hover effects, availability badges and ratings
- Booking modal: trainer schedule, date selection, time slot availability, form validation
- Workout plans loaded by JavaScript, filterable by All / Beginner / Advanced
- Pricing section and scroll animations

## Project Structure
    fitness-trainer-website/
    ├── index.html
    ├── styles/
    │   ├── main.css
    │   └── utilities.css
    ├── scripts/
    │   └── app.js
    ├── images/
    └── README.md

## Run Locally
Open `index.html` in a browser.

## Deploy on GitHub Pages
1. Create a public repository named `fitness-trainer-website` and upload these files.
2. Go to Settings > Pages > Source: "Deploy from a branch" > `main` / `(root)` > Save.
3. Live site: `https://<your-username>.github.io/fitness-trainer-website`

## Notes
Frontend only: trainers, ratings and prices are demo data. Bookings are saved in the
browser's localStorage; no email is actually sent.
