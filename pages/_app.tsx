import { useEffect } from "react";
import type { AppProps } from "next/app";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { initCopyCommandListener } from "lib/copy";
import "../styles/globals.css";

const sansFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const monoFont = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

function MyApp({ Component, pageProps }: AppProps) {
  useEffect(() => {
    return initCopyCommandListener();
  }, []);

  return (
    <div className={`${sansFont.variable} ${monoFont.variable} app-root`}>
      <Component {...pageProps} />
    </div>
  );
}

export default MyApp;
