// app/api/getToken/route.js
// Sarvam STT uses API key directly via WebSocket, no separate token endpoint needed
// This route now just returns the API key indicator for the client to use

export async function GET() {
  try {
    // Sarvam's streaming STT connects via WebSocket with api-subscription-key as a header
    // We return a simple auth token = the API key itself (kept server-side safe)
    return Response.json({ 
      token: process.env.SARVAM_API_KEY,
      type: "api-key"
    });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}