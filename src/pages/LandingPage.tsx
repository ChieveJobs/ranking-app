import { Link } from "react-router-dom";

const features = [
  {
    icon: "🗂️",
    title: "Your own lists",
    body: "Create a list for anything — games, films, toppings, playlists.",
  },
  {
    icon: "↕️",
    title: "Drag to rank",
    body: "Pull items from the unranked pool and order them by dragging.",
  },
  {
    icon: "🎲",
    title: "Decide at random",
    body: "Can't choose? Let the random picker pick from your unranked items.",
  },
];

export default function LandingPage() {
  return (
    <div style={styles.page}>
      <main style={styles.card}>
        <p style={styles.eyebrow}>Rank King</p>
        <h1 style={styles.title}>What deserves the top spot?</h1>
        <p style={styles.subtitle}>
          Create, organize, and rank your lists with ease — then export your
          final ranking as a clean numbered list.
        </p>

        <div style={styles.actions}>
          <Link to='/login' style={styles.primaryButton}>
            Log in / Sign up
          </Link>
          <a href='#features' style={styles.secondaryButton}>
            How it works
          </a>
        </div>
      </main>

      <section id='features' style={styles.features}>
        {features.map((feature) => (
          <article key={feature.title} style={styles.feature}>
            <span style={styles.featureIcon}>{feature.icon}</span>
            <h2 style={styles.featureTitle}>{feature.title}</h2>
            <p style={styles.featureBody}>{feature.body}</p>
          </article>
        ))}
      </section>
    </div>
  );
}

const styles = {
  page: {
    flex: 1,
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    gap: "48px",
    padding: "48px 24px",
    background:
      "radial-gradient(ellipse 60% 45% at 50% 0%, var(--accent-bg), transparent), var(--bg)",
  },
  card: {
    maxWidth: "640px",
    textAlign: "center" as const,
  },
  eyebrow: {
    margin: "0 0 12px",
    fontSize: "13px",
    fontWeight: 700,
    letterSpacing: "0.1em",
    textTransform: "uppercase" as const,
    color: "var(--accent)",
  },
  title: {
    fontSize: "48px",
    lineHeight: 1.1,
    letterSpacing: "-0.03em",
    margin: "0 0 16px",
    color: "var(--text-h)",
  },
  subtitle: {
    fontSize: "18px",
    lineHeight: 1.55,
    color: "var(--text)",
    margin: "0 auto 32px",
    maxWidth: "520px",
  },
  actions: {
    display: "flex",
    gap: "12px",
    justifyContent: "center",
    flexWrap: "wrap" as const,
  },
  primaryButton: {
    padding: "12px 24px",
    fontWeight: 600,
    color: "var(--bg)",
    background: "var(--accent)",
    borderRadius: "10px",
    textDecoration: "none",
  },
  secondaryButton: {
    padding: "12px 24px",
    fontWeight: 600,
    color: "var(--text-h)",
    background: "var(--code-bg)",
    border: "1px solid var(--border)",
    borderRadius: "10px",
    textDecoration: "none",
  },
  features: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
    width: "100%",
    maxWidth: "880px",
  },
  feature: {
    padding: "20px",
    textAlign: "left" as const,
    background: "var(--code-bg)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius)",
    boxShadow: "var(--shadow)",
  },
  featureIcon: {
    fontSize: "22px",
    display: "block",
    marginBottom: "10px",
  },
  featureTitle: {
    fontSize: "17px",
    margin: "0 0 6px",
    color: "var(--text-h)",
  },
  featureBody: {
    fontSize: "15px",
    lineHeight: 1.5,
    color: "var(--text)",
  },
};
