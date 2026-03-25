import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div>
          <p className="footer-kicker">Northstar Journal / End Matter</p>
          <p className="footer-copy">
            Essays on craft, cities, design, and building durable creative work.
          </p>
        </div>

        <div className="footer-links">
          <Link href="/categories/writing-life">Writing Life</Link>
          <Link href="/categories/city-notes">City Notes</Link>
          <Link href="/categories/digital-craft">Digital Craft</Link>
          <Link href="/categories/design">Design</Link>
        </div>
      </div>
    </footer>
  );
}
