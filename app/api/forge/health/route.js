export async function GET() {
  return Response.json({
    ok: true,
    service: "ForgeGUI Lite Bridge",
    version: "0.1.0"
  });
}

export async function POST(request) {
  try {
    const body = await request.json();

    if (body?.action !== "ping") {
      return Response.json(
        { ok: false, error: "Unknown action" },
        { status: 400 }
      );
    }

    return Response.json({
      ok: true,
      service: "ForgeGUI Lite Bridge",
      version: "0.1.0",
      receivedFrom: typeof body.source === "string" ? body.source : null,
      message: "Connection successful!"
    });
  } catch {
    return Response.json(
      { ok: false, error: "Invalid JSON body" },
      { status: 400 }
    );
  }
}
