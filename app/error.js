"use client";

import { useEffect } from "react";

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "2rem",
        textAlign: "center"
      }}
    >
      <section>
        <p style={{ margin: 0, color: "#776659", letterSpacing: "0.08em", textTransform: "uppercase" }}>Error</p>
        <h1 style={{ margin: "0.5rem 0 0", color: "#2f2418" }}>Something went wrong</h1>
        <p style={{ margin: "0.75rem 0 1.25rem", color: "#5f5145" }}>
          We hit an unexpected issue while loading this page.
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
          Try again
        </button>
      </section>
    </main>
  );
}
