import Head from "next/head";
import { Archivo, Libre_Baskerville } from "next/font/google";
import { SessionProvider } from "next-auth/react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "@/styles/globals.css";

const headingFont = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-heading",
});

const bodyFont = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
});

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>Northstar Journal</title>
        <meta
          name="description"
          content="A modern editorial blog about writing, design, digital craft, and city life."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <SessionProvider session={pageProps.session}>
        <div className={`${headingFont.variable} ${bodyFont.variable}`}>
          <div className="page-frame">
            <Header />
            <main>
              <Component {...pageProps} />
            </main>
            <Footer />
          </div>
        </div>
      </SessionProvider>
    </>
  );
}
