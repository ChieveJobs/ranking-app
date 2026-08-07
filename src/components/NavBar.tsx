import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { signOut } = useAuth();

  return (
    <nav style={styles.nav}>
      <Link to='/app'>Lists</Link>

      <button onClick={signOut} style={styles.button}>
        Logout
      </button>
    </nav>
  );
}

const styles = {
  nav: {
    display: "flex",
    gap: "20px",
    padding: "15px 20px",
    borderBottom: "1px solid var(--border)",
    alignItems: "center",
  },
  button: {
    marginLeft: "auto",
  },
};
