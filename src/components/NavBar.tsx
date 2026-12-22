import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { user, signOut } = useAuth();

  return (
    <nav style={styles.nav}>
      <Link to='/app' style={styles.brand}>
        <span style={styles.logo}>🏆</span>
        Rank King
      </Link>

      <div style={styles.spacer} />

      {user?.email && <span style={styles.email}>{user.email}</span>}

      <button onClick={signOut} style={styles.button}>
        Logout
      </button>
    </nav>
  );
}

const styles = {
  nav: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    padding: "12px 24px",
    borderBottom: "1px solid var(--border)",
    background: "var(--bg)",
    position: "sticky" as const,
    top: 0,
    zIndex: 50,
  },
  brand: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "17px",
    fontWeight: 700,
    letterSpacing: "-0.02em",
    color: "var(--text-h)",
    textDecoration: "none",
  },
  logo: {
    fontSize: "19px",
    lineHeight: 1,
  },
  spacer: {
    flex: 1,
  },
  email: {
    fontSize: "14px",
    color: "var(--text)",
    maxWidth: "280px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap" as const,
  },
  button: {
    padding: "7px 14px",
    fontSize: "14px",
    fontWeight: 600,
    borderRadius: "8px",
    border: "1px solid var(--border)",
    background: "var(--code-bg)",
    color: "var(--text-h)",
    cursor: "pointer",
  },
};
