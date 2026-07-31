import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Ranking App</h1>

      <p style={styles.subtitle}>
        Create, organize, and rank your lists with ease.
      </p>

      <div style={styles.actions}>
        <Link to='/login' style={styles.button}>
          Login
        </Link>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column" as const,
    justifyContent: "center",
    alignItems: "center",
    padding: "2rem",
    textAlign: "center" as const,
    background: "#f5f5f5",
  },
  title: {
    fontSize: "3rem",
    marginBottom: "1rem",
  },
  subtitle: {
    fontSize: "1.2rem",
    color: "#666",
    marginBottom: "2rem",
  },
  actions: {
    display: "flex",
    gap: "1rem",
  },
  button: {
    padding: "0.75rem 1.5rem",
    background: "#2563eb",
    color: "white",
    borderRadius: "8px",
    textDecoration: "none",
  },
  secondaryButton: {
    padding: "0.75rem 1.5rem",
    background: "#e5e7eb",
    color: "#111",
    borderRadius: "8px",
    textDecoration: "none",
  },
};
