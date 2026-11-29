"use client";

import { useState } from "react";

export default function Home() {
  const [status, setStatus] = useState("idle");
  const [result, setResult] = useState(null);

  async function testConnection() {
    setStatus("loading");
    setResult(null);

    try {
      const response = await fetch("/api/forge/health", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ping",
          source: "ForgeGUI Web Tester"
        })
      });

      const data = await response.json();
      setResult({ httpStatus: response.status, ...data });
      setStatus(response.ok && data.ok ? "success" : "error");
    } catch {
      setResult({
        ok: false,
        error: "Tidak dapat menghubungi backend."
      });
      setStatus("error");
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      display: "grid",
      placeItems: "center",
      padding: 24,
      background: "#0b1020",
      color: "#f8fafc",
      fontFamily: "Arial, sans-serif"
    }}>
      <section style={{
        width: "100%",
        maxWidth: 560,
        padding: 28,
        border: "1px solid #26334f",
        borderRadius: 18,
        background: "#111a2e"
      }}>
        <p style={{ color: "#8da8d8", fontSize: 13, letterSpacing: 2 }}>
          FORGEGUI LITE BRIDGE
        </p>
        <h1 style={{ fontSize: 30, margin: "8px 0" }}>
          Connection Tester
        </h1>
        <p style={{ color: "#b8c4d9", lineHeight: 1.6 }}>
          Uji komunikasi POST antara aplikasi klien dan backend ForgeGUI.
        </p>

        <button
          onClick={testConnection}
          disabled={status === "loading"}
          style={{
            marginTop: 18,
            width: "100%",
            padding: "14px 18px",
            border: 0,
            borderRadius: 10,
            background: status === "loading" ? "#52627f" : "#4778f5",
            color: "white",
            fontSize: 16,
            fontWeight: 700,
            cursor: status === "loading" ? "wait" : "pointer"
          }}
        >
          {status === "loading" ? "Menguji koneksi..." : "Test POST Connection"}
        </button>

        {result && (
          <div style={{
            marginTop: 20,
            padding: 16,
            borderRadius: 12,
            background: "#080e1b",
            border: "1px solid " + (status === "success" ? "#267b59" : "#8b4141")
          }}>
            <strong style={{
              color: status === "success" ? "#65e6a5" : "#ff9292"
            }}>
              {status === "success" ? "KONEKSI BERHASIL" : "KONEKSI GAGAL"}
            </strong>
            <pre style={{
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
              color: "#d7e2f5",
              fontSize: 13,
              lineHeight: 1.5,
              marginBottom: 0
            }}>
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}

        <p style={{ color: "#7889a7", fontSize: 12, marginTop: 24 }}>
          Backend v0.1.0 · Test ini belum menghubungkan Roblox Studio Lite.
        </p>
      </section>
    </main>
  );
}
