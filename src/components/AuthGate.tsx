// components/AuthGate.tsx
import { useState, type FormEvent } from "react";
import { Outlet } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

type Mode = "signIn" | "signUp";

function AuthGate() {
  const { user, loading, signIn, signUp } = useAuth();

  const [mode, setMode] = useState<Mode>("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    setError(null);
    setSubmitting(true);

    try {
      if (mode === "signIn") {
        await signIn(email, password);
      } else {
        await signUp(email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div>Loading...</div>;
  }

  if (user) {
    return <Outlet />;
  }

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.form}>
        <p style={styles.eyebrow}>Rank King</p>
        <h2 style={styles.title}>{mode === "signIn" ? "Log in" : "Sign up"}</h2>
        <p style={styles.subtitle}>
          {mode === "signIn"
            ? "Welcome back — pick up your rankings."
            : "Create an account to start ranking."}
        </p>

        <input
          type='email'
          placeholder='Email'
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={styles.input}
          required
        />

        <input
          type='password'
          placeholder='Password'
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={styles.input}
          required
          minLength={6}
        />

        {error && <div style={styles.error}>{error}</div>}

        <button type='submit' disabled={submitting} style={styles.button}>
          {submitting
            ? "Please wait..."
            : mode === "signIn"
              ? "Log in"
              : "Sign up"}
        </button>

        <button
          type='button'
          onClick={() => {
            setMode(mode === "signIn" ? "signUp" : "signIn");
            setError(null);
          }}
          style={styles.switchButton}
        >
          {mode === "signIn"
            ? "Need an account? Sign up"
            : "Already have an account? Log in"}
        </button>
      </form>
    </div>
  );
}

export default AuthGate;

const styles = {
  container: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "32px 16px",
  },

  form: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "12px",
    width: "100%",
    maxWidth: "360px",
    padding: "28px",
    background: "var(--code-bg)",
    borderRadius: "var(--radius)",
    border: "1px solid var(--border)",
    boxShadow: "var(--shadow)",
  },

  eyebrow: {
    margin: 0,
    fontSize: "12px",
    fontWeight: 700,
    letterSpacing: "0.1em",
    textTransform: "uppercase" as const,
    color: "var(--accent)",
  },

  title: {
    margin: 0,
    fontSize: "26px",
    color: "var(--text-h)",
  },

  subtitle: {
    margin: "0 0 8px",
    fontSize: "15px",
    color: "var(--text)",
  },

  input: {
    width: "100%",
    padding: "11px 12px",
    borderRadius: "9px",
    border: "1px solid var(--border)",
    background: "var(--bg)",
    color: "var(--text-h)",
  },

  error: {
    padding: "10px 12px",
    borderRadius: "8px",
    background: "var(--danger-bg)",
    color: "var(--danger)",
    fontSize: "14px",
  },

  button: {
    padding: "11px",
    borderRadius: "9px",
    border: "1px solid var(--accent)",
    background: "var(--accent)",
    color: "var(--bg)",
    fontWeight: 600,
    cursor: "pointer",
  },

  switchButton: {
    border: "none",
    background: "transparent",
    color: "var(--accent)",
    cursor: "pointer",
    fontSize: "14px",
  },
} as const;
