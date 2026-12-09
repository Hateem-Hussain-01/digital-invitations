import Link from "next/link";

/**
 * Not-found state for a public invitation — shown when the slug has no
 * invitation. Same cream / serif / gold-divider treatment as the loading
 * state, with a gold back-to-home action.
 */
export default function InviteNotFound() {
  return (
    <main
      style={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        padding: 24,
        backgroundColor: "#F4EFE6",
        textAlign: "center",
      }}
    >
      <p className="di-eyebrow">Digital Invitations</p>
      <p className="di-ornament" aria-hidden="true">
        &#10022; &#10087; &#10022;
      </p>
      <h1 className="font-display" style={{ margin: 0, fontSize: 32, color: "#101010" }}>
        <span className="font-script" style={{ color: "#B78829" }}>
          Invitation
        </span>{" "}
        not found
      </h1>
      <div className="di-gold-divider" aria-hidden="true">
        <span>&#10022;</span>
      </div>
      <p style={{ margin: "0 0 8px", color: "#6d4c2a", fontSize: 15, maxWidth: 420 }}>
        This invitation may have been removed, or the link may not be
        correct. Please check the link and try again.
      </p>
      <Link href="/" className="di-btn-gold">
        Back to home
      </Link>
    </main>
  );
}
