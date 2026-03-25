import Link from "next/link";
import { signIn, signOut, useSession } from "next-auth/react";

export default function Header() {
  const { data: session, status } = useSession();
  const role = session?.user?.role || "guest";

  return (
    <header className="site-header">
      <div className="shell topbar">
        <p className="topbar-note">Issue 08 / March 2026</p>
        <div className="topbar-auth">
          <p className="topbar-note">Essays, field notes, and slow internet opinions</p>
          {status === "authenticated" ? (
            <div className="auth-status">
              <span className={`user-chip ${role === "admin" ? "admin-chip" : ""}`}>
                {role === "admin" ? "Admin" : "User"}
              </span>
              <span className="user-name">{session.user.name}</span>
              <button type="button" className="auth-link" onClick={() => signOut()}>
                Sign out
              </button>
            </div>
          ) : (
            <button type="button" className="auth-link" onClick={() => signIn("google")}>
              Sign in with Google
            </button>
          )}
        </div>
      </div>

      <div className="shell masthead">
        <div className="masthead-lockup">
          <Link href="/" className="brand-mark">
            Northstar Journal
          </Link>
          <p className="masthead-tagline">Independent magazine for deliberate creative work.</p>
        </div>

        <nav className="nav-links" aria-label="Primary">
          <Link href="/categories/writing-life">Writing Life</Link>
          <Link href="/categories/digital-craft">Digital Craft</Link>
          <Link href="/categories/city-notes">City Notes</Link>
          <Link href="/categories/design">Design</Link>
        </nav>
      </div>
    </header>
  );
}
