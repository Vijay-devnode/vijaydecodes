export default function NotFound() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "2rem",
        textAlign: "center",
        background:
          "radial-gradient(circle at top left, rgba(255, 193, 145, 0.45), transparent 30%), linear-gradient(135deg, #f8f2ea, #efe5d9 55%, #f7efe7)"
      }}
    >
      <section>
        <p style={{ margin: 0, color: "#776659", letterSpacing: "0.08em", textTransform: "uppercase" }}>404</p>
        <h1 style={{ margin: "0.5rem 0 0", color: "#2f2418" }}>Page not found</h1>
        <p style={{ margin: "0.75rem 0 0", color: "#5f5145" }}>
          The page you requested does not exist.
        </p>
      </section>
    </main>
  );
}
