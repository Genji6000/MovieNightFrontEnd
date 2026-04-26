# Movie Night Picker — User & History Service (Frontend)

## Overview
React SPA with dark cinematic UI for user auth, friend management, session history, and stats.

**Built by:** Amr Mohamed (228410)  
**Course:** Cloud Computing (25CSCI37H)

## Quick Start
```bash
git clone https://github.com/<username>/movie-night-frontend.git
cd movie-night-frontend
npm install
# Create .env file with:
# VITE_API_URL=http://localhost:5000/api
npm run dev
```

## Pages
| Route | Description |
|-------|-------------|
| `/login` | User login |
| `/signup` | User registration |
| `/friends` | Friend management + session invites |
| `/history` | Paginated session history |
| `/profile` | User profile + top movies |

## Deployment
See [docs/VERCEL_DEPLOYMENT.md](docs/VERCEL_DEPLOYMENT.md)

## Environment Variables
| Variable | Description |
|----------|-------------|
| VITE_API_URL | Backend API base URL |
