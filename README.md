# Jeete Portfolio

## TwozeroAI chatbot on Vercel

The chatbot uses the Vercel serverless function at `/api/chat` to keep the TwozeroAI API key out of browser code. Deploy this project to Vercel, then add these environment variables in the Vercel project settings:

- `TWOZEROAI_API_KEY`: the API key created in the TwozeroAI customer portal. Keep it secret; do not add it to frontend code or commit it.
- `TWOZEROAI_BASE_URL`: `https://ai.twozero.io` (the production gateway URL).

Configure the API key's TwozeroAI IP allowlist to permit the Vercel function's outbound traffic; use a stable Vercel egress IP if the key requires a fixed address. Redeploy after setting or changing environment variables. The chat widget is loaded on all pages that use the shared `js/script.js` and `css/style.css`. The website can still be viewed without the API key, but chat replies require the function to be deployed and configured.
