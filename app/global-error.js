"use client";

import { useEffect } from "react";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: "2rem",
          textAlign: "center",
          fontFamily: "system-ui, sans-serif",
          background: "#f8f2ea",
          color: "#2f2418"
        }}
      >
        <section>
          <p style={{ margin: 0, color: "#776659", letterSpacing: "0.08em", textTransform: "uppercase" }}>Critical error</p>
          <h1 style={{ margin: "0.5rem 0 0" }}>Application failed to load</h1>
          <p style={{ margin: "0.75rem 0 1.25rem", color: "#5f5145" }}>
            Please retry. If this persists, redeploy with a clean build.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              border: 0,
              borderRadius: "999px",
              padding: "0.7rem 1.2rem",
              background: "#2f2418",
              color: "#fff"
            }}
          >
            Retry
          </button>
        </section>
      </body>
    </html>
  );
}
