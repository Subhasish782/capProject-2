import type { AppProps } from "next/app";
import { SessionProvider } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/router";
import { DM_Sans, Inter } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import { ToastProvider } from "@/components/Toast";
import "@/styles/globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-geist-sans" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-display" });

export default function App({
  Component,
  pageProps: { session, ...pageProps },
}: AppProps) {
  const router = useRouter();

  return (
    <SessionProvider session={session}>
      <ToastProvider>
        <div className={`${inter.variable} ${dmSans.variable} min-h-screen font-sans`}>
          <Navbar />
          <AnimatePresence mode="wait" initial={false}>
            <motion.main
              key={router.asPath}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto max-w-6xl px-4 py-10 sm:px-6"
            >
              <Component {...pageProps} />
            </motion.main>
          </AnimatePresence>
        </div>
      </ToastProvider>
    </SessionProvider>
  );
}
