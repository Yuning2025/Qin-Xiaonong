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
