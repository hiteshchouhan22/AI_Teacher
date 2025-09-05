// ResponsiveVoice API (client-side recommended, but here is a server-side example)

// export async function GET(req) {
//   // WARNING: Do not expose your keys
//   // WARNING: If you host publicly your project, add an authentication layer to limit the consumption of Azure resources

//   const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
//   const text = req.nextUrl.searchParams.get("text") || "こんにちは";
//   console.log("[TTS API] Requesting Gemini TTS:", { text });

//   const payload = {
//     contents: [{ parts: [{ text }] }],
//     responseModalities: ['AUDIO']
//   };

//   const response = await fetch(
//     `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${GEMINI_API_KEY}`,
//     {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(payload)
//     }
//   );
//   console.log("[TTS API] Gemini TTS response status:", response.status);
//   if (!response.ok) {
//     const errorText = await response.text();
//     console.error("[TTS API] Gemini TTS error:", errorText);
//     return new Response(JSON.stringify({ error: errorText }), { status: response.status, headers: { "Content-Type": "application/json" } });
//   }
//   const result = await response.json();
//   const data = result.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
//   if (!data) {
//     console.error("[TTS API] Gemini TTS missing audio data:", result);
//     return new Response(JSON.stringify({ error: "No audio data returned" }), { status: 500, headers: { "Content-Type": "application/json" } });
//   }
//   const audioBuffer = Buffer.from(data, 'base64');
//   console.log("[TTS API] Gemini TTS audio buffer length:", audioBuffer.byteLength);
//   return new Response(audioBuffer, {
//     headers: {
//       "Content-Type": "audio/wav"
//     }
//   });
// }

export async function GET(req) {
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  const text = req.nextUrl.searchParams.get("text") || "こんにちは";
  console.log("[TTS API] Requesting Gemini TTS:", { text });

    const payload = {
      model: "gemini-2.5-flash-preview-tts",
      contents: [{
        parts: [{ text }]
      }],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: "Kore"
            }
          }
        }
      }
    };

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }
  );
  console.log("[TTS API] Gemini TTS response status:", response.status);
  if (!response.ok) {
    const errorText = await response.text();
    console.error("[TTS API] Gemini TTS error:", errorText);
    return new Response(JSON.stringify({ error: errorText }), { status: response.status, headers: { "Content-Type": "application/json" } });
  }
  const result = await response.json();
  const data = result.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!data) {
    console.error("[TTS API] Gemini TTS missing audio data:", result);
    return new Response(JSON.stringify({ error: "No audio data returned" }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
  const audioBuffer = Buffer.from(data, 'base64');
  console.log("[TTS API] Gemini TTS audio buffer length:", audioBuffer.byteLength);
  return new Response(audioBuffer, {
    headers: {
      "Content-Type": "audio/wav"
    }
  });
}
