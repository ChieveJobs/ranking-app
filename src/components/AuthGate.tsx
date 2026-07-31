// components/AuthGate.tsx
import { useState, type ReactNode, type FormEvent } from "react";

import { useAuth } from "../context/AuthContext";

type Mode = "signIn" | "signUp";

function AuthGate({ children }: { children: ReactNode }) {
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
    return <>{children}</>;
  }

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.form}>
        <h1 style={styles.title}>{mode === "signIn" ? "Log in" : "Sign up"}</h1>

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
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "100vh",
  },

  form: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "12px",
    width: "320px",
    padding: "24px",
    background: "var(--code-bg)",
    borderRadius: "12px",
    border: "1px solid var(--border)",
    boxShadow: "var(--shadow)",
  },

  title: {
    margin: 0,
    marginBottom: "8px",
    color: "var(--text-h)",
  },

  input: {
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid var(--border)",
    background: "var(--bg)",
    color: "var(--text)",
  },

  error: {
    color: "#d32f2f",
    fontSize: "14px",
  },

  button: {
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid var(--accent)",
    background: "var(--accent-bg)",
    color: "var(--accent)",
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
