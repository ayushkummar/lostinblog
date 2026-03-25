import Head from "next/head";
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <>
      <Head>
        <title>Page not found | Northstar Journal</title>
      </Head>

      <section className="shell not-found">
        <p className="eyebrow">404</p>
        <h1>This page wandered off.</h1>
        <p>
          The link may be outdated, but the journal is still full of good reading.
        </p>
        <Link href="/" className="button-primary">
          Return home
        </Link>
      </section>
    </>
  );
}
