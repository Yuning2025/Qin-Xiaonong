<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1MwDeEpfJLzCVy7pCxsvZOCcqT4fDtzXp

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Create a `.env.local` from `.env.example` and fill in:
   `GEMINI_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `VITE_API_BASE`
3. Apply the Supabase schema:
   `server/schema.sql`
4. Run the API server:
   `npm run dev:server`
5. Run the frontend:
   `npm run dev`
