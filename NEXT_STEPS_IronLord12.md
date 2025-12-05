1) Push to GitHub.
2) Render backend: rootDir=backend, build=npm install, start=node server.js, set envs.
3) Vercel frontend: set VITE_API_BASE_URL to Render URL.
4) Test /health and use dashboard.
