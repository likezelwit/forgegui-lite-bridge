"use client";

import { useState } from "react";

export default function Home() {
  const [connectionStatus, setConnectionStatus] = useState("idle");
  const [connectionResult, setConnectionResult] = useState(null);
  const [prompt, setPrompt] = useState("Buat konsep game horror sederhana di Roblox dengan satu rumah tua dan suasana mencekam.");
  const [generationStatus, setGenerationStatus] = useState("idle");
  const [generationResult, setGenerationResult] = useState(null);

  async function testConnection() {
    setConnectionStatus("loading");
    setConnectionResult(null);

    try {
      const response = await fetch("/api/forge/health", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "ping", source: "ForgeGUI Web Tester" })
      });
      const data = await response.json();
      setConnectionResult({ httpStatus: response.status, ...data });
      setConnectionStatus(response.ok && data.ok ? "success" : "error");
    } catch {
      setConnectionResult({ ok: false, error: "Tidak dapat menghubungi backend." });
      setConnectionStatus("error");
    }
  }

  async function generate() {
    if (!prompt.trim() || generationStatus === "loading") return;

    setGenerationStatus("loading");
    setGenerationResult(null);

    try {
      const response = await fetch("/api/forge/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim() })
      });
      const data = await response.json();
      setGenerationResult({ httpStatus: response.status, ...data });
      setGenerationStatus(response.ok && data.ok ? "success" : "error");
    } catch {
      setGenerationResult({ ok: false, error: "Tidak dapat menghubungi layanan AI." });
      setGenerationStatus("error");
    }
  }

  const panel = {
    padding: 20,
    border: "1px solid #26334f",
    borderRadius: 14,
    background: "#0d1527",
    marginTop: 18
  };

  const buttonStyle = (disabled) => ({
    width: "100%",
    padding: "13px 16px",
    border: 0,
    borderRadius: 10,
    background: disabled ? "#52627f" : "#4778f5",
    color: "white",
    fontSize: 15,
    fontWeight: 700,
    cursor: disabled ? "wait" : "pointer"
  });

  return (
    <main style={{
      minHeight: "100vh",
      padding: "40px 20px",
      background: "#0b1020",
      color: "#f8fafc",
      fontFamily: "Arial, sans-serif"
    }}>
      <div style={{ width: "100%", maxWidth: 680, margin: "0 auto" }}>
        <p style={{ color: "#8da8d8", fontSize: 13, letterSpacing: 2 }}>
          FORGEGUI LITE BRIDGE
        </p>
        <h1 style={{ fontSize: 32, margin: "8px 0" }}>AI Bridge Tester</h1>
        <p style={{ color: "#b8c4d9", lineHeight: 1.6, marginTop: 0 }}>
          Uji koneksi backend dan kirim instruksi ke Gemini.
        </p>

        <section style={panel}>
          <h2 style={{ fontSize: 18, marginTop: 0 }}>1. Backend connection</h2>
          <button onClick={testConnection} disabled={connectionStatus === "loading"} style={buttonStyle(connectionStatus === "loading")}>
            {connectionStatus === "loading" ? "Menguji koneksi..." : "Test POST Connection"}
          </button>
          {connectionResult && (
            <pre style={{
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
              color: connectionStatus === "success" ? "#8df0b8" : "#ff9292",
              fontSize: 12,
              lineHeight: 1.5,
              marginBottom: 0
            }}>{JSON.stringify(connectionResult, null, 2)}</pre>
          )}
        </section>

        <section style={panel}>
          <h2 style={{ fontSize: 18, marginTop: 0 }}>2. Gemini generation</h2>
          <label htmlFor="forge-prompt" style={{ display: "block", color: "#b8c4d9", fontSize: 13, marginBottom: 8 }}>
            Instruksi
          </label>
          <textarea
            id="forge-prompt"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            maxLength={10000}
            rows={5}
            style={{
              boxSizing: "border-box",
              width: "100%",
              resize: "vertical",
              padding: 13,
              borderRadius: 10,
              border: "1px solid #344563",
              background: "#080e1b",
              color: "#f8fafc",
              font: "inherit",
              lineHeight: 1.5
            }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", color: "#7889a7", fontSize: 12, margin: "7px 0 14px" }}>
            <span>Model: Gemini 3.8 Flash</span>
            <span>{prompt.length}/10000</span>
          </div>
          <button onClick={generate} disabled={generationStatus === "loading" || !prompt.trim()} style={buttonStyle(generationStatus === "loading" || !prompt.trim())}>
            {generationStatus === "loading" ? "Gemini sedang berpikir..." : "Generate"}
          </button>
          {generationResult && (
            <div style={{
              marginTop: 16,
              padding: 14,
              borderRadius: 10,
              background: "#080e1b",
              border: "1px solid " + (generationStatus === "success" ? "#267b59" : "#8b4141")
            }}>
              <strong style={{ color: generationStatus === "success" ? "#65e6a5" : "#ff9292" }}>
                {generationStatus === "success" ? "GENERASI BERHASIL" : "GENERASI GAGAL"}
              </strong>
              {generationResult.text ? (
                <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", color: "#d7e2f5", fontSize: 13, lineHeight: 1.6, fontFamily: "Arial, sans-serif" }}>
                  {generationResult.text}
                </pre>
              ) : (
                <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", color: "#d7e2f5", fontSize: 12, lineHeight: 1.5 }}>
                  {JSON.stringify(generationResult, null, 2)}
                </pre>
              )}
            </div>
          )}
        </section>

        <p style={{ color: "#7889a7", fontSize: 12, marginTop: 22 }}>
          Prototype pengujian AI · Belum terhubung ke Roblox Studio Lite.
        </p>
      </div>
    </main>
  );
}
