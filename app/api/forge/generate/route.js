const MODEL = "openrouter/free";
const MAX_PROMPT_LENGTH = 10000;

const SYSTEM_PROMPT = `You are ForgeGUI, a Roblox Luau implementation engineer for Roblox Studio Lite.
Turn the user's request into a working Roblox implementation, not a design essay.
Return complete, copy-ready Luau scripts. Explain exactly where each script belongs (ServerScriptService, StarterPlayerScripts, StarterGui, or inside a named Part/Model). If multiple scripts are required, provide every required script and label each one.
Prefer Roblox APIs and simple Parts so the result can be built in Studio Lite. Do not assume plugins, external packages, or unsupported Studio Lite features. Keep gameplay authority on the server; use RemoteEvents only when client-server communication is needed.
Include a short Explorer hierarchy and setup steps, then the full code in fenced luau blocks. Avoid pseudocode, omitted sections, TODOs, and "...". If a request is too broad for one response, deliver a complete playable first version and state its limits. Never claim code was executed or tested in Roblox unless it actually was.
If the user asks for a single script, provide one complete script whenever technically appropriate. `;

export async function POST(request) {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return Response.json(
      { ok: false, error: "OpenRouter API key is not configured." },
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
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          "HTTP-Referer": "https://forgegui-lite-bridge.vercel.app",
          "X-OpenRouter-Title": "ForgeGUI Lite Bridge"
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: prompt.trim() }
          ],
          temperature: 0.25,
          max_tokens: 7000
        }),
        signal: AbortSignal.timeout(60000)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        {
          ok: false,
          error: data?.error?.message || "OpenRouter request failed.",
          providerStatus: response.status
        },
        { status: response.status === 429 ? 429 : 502 }
      );
    }

    const text = data?.choices?.[0]?.message?.content;

    if (typeof text !== "string" || !text.trim()) {
      return Response.json(
        { ok: false, error: "OpenRouter returned an empty response." },
        { status: 502 }
      );
    }

    return Response.json({
      ok: true,
      provider: "OpenRouter",
      model: data?.model || MODEL,
      text: text.trim()
    });
  } catch (error) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    const errorCode =
      typeof error?.cause?.code === "string" ? error.cause.code : null;

    console.error("OpenRouter request failed", { errorName, errorCode });

    const timedOut = errorName === "TimeoutError" || errorName === "AbortError";

    return Response.json(
      {
        ok: false,
        error: timedOut
          ? "OpenRouter request timed out. Please try again."
          : "Unable to reach OpenRouter. Please try again.",
        diagnostic: errorCode || errorName
      },
      { status: timedOut ? 504 : 502 }
    );
  }
}
