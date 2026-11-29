const MODEL = "gemini-3.8-flash";
const MAX_PROMPT_LENGTH = 10000;

export async function POST(request) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === "REPLACE_WITH_REAL_GEMINI_API_KEY") {
    return Response.json(
      { ok: false, error: "Gemini API key is not configured." },
      { status: 503 }
    );
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { ok: false, error: "Invalid JSON body." },
      { status: 400 }
    );
  }

  const prompt = body?.prompt;

  if (typeof prompt !== "string" || !prompt.trim()) {
    return Response.json(
      { ok: false, error: "A non-empty prompt is required." },
      { status: 400 }
    );
  }

  if (prompt.length > MAX_PROMPT_LENGTH) {
    return Response.json(
      { ok: false, error: `Prompt must be ${MAX_PROMPT_LENGTH} characters or fewer.` },
      { status: 413 }
    );
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: prompt.trim() }]
            }
          ],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 4096
          }
        }),
        signal: AbortSignal.timeout(30000)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        {
          ok: false,
          error: data?.error?.message || "Gemini request failed."
        },
        { status: response.status === 429 ? 429 : 502 }
      );
    }

    const text = data?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("")
      .trim();

    if (!text) {
      return Response.json(
        { ok: false, error: "Gemini returned an empty response." },
        { status: 502 }
      );
    }

    return Response.json({
      ok: true,
      model: MODEL,
      text
    });
  } catch (error) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    const errorCode =
      typeof error?.cause?.code === "string" ? error.cause.code : null;

    console.error("Gemini request failed", { errorName, errorCode });

    const timedOut = errorName === "TimeoutError" || errorName === "AbortError";

    return Response.json(
      {
        ok: false,
        error: timedOut
          ? "Gemini request timed out. Please try again."
          : "Unable to reach Gemini. Please try again.",
        diagnostic: errorCode || errorName
      },
      { status: timedOut ? 504 : 502 }
    );
  }
}
