import Head from "next/head";
import Link from "next/link";
import { useSession, signIn } from "next-auth/react";
import { motion } from "framer-motion";

export default function Home() {
  const { data: session } = useSession();

  return (
    <>
      <Head>
        <title>Human-Centered Analysis of AI on Indian Languages</title>
        <meta
          name="description"
          content="Capstone: test AI outputs on Odia, Hindi, Bengali, and Tamil; collect human feedback; explore analytics."
        />
      </Head>

      <div className="mx-auto max-w-3xl text-center">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm font-medium uppercase tracking-widest text-accent-deep"
        >
          {/* Capstone project */}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="mt-4 font-display text-4xl font-bold leading-tight text-ink-950 sm:text-5xl text-balance"
        >
          Human-centered analysis of AI performance on Indian languages
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-6 text-lg text-ink-600 text-balance"
        >
          Run structured tests across languages and tasks, powered by a
          multilingual sentiment AI model. Record expert and community feedback,
          and visualize where models succeed or need improvement.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          {session ? (
            <Link href="/test" className="inline-flex">
              <motion.span
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.98 }}
                className="rounded-full bg-accent px-8 py-3 text-base font-semibold text-white shadow-card"
              >
                Start testing AI
              </motion.span>
            </Link>
          ) : (
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => signIn("google", { callbackUrl: "/test" })}
              className="rounded-full bg-accent px-8 py-3 text-base font-semibold text-white shadow-card"
            >
              Sign in to start testing
            </motion.button>
          )}
          {session ? (
            <Link href="/dashboard" className="inline-flex">
              <motion.span
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="rounded-full border border-ink-200 bg-white px-8 py-3 text-base font-semibold text-ink-800 shadow-sm"
              >
                View dashboard
              </motion.span>
            </Link>
          ) : (
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
              className="rounded-full border border-ink-200 bg-white px-8 py-3 text-base font-semibold text-ink-800 shadow-sm"
            >
              View dashboard
            </motion.button>
          )}
        </motion.div>

        <motion.ul
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.28 }}
          className="mt-16 grid gap-4 text-left sm:grid-cols-3"
        >
          {[
            "Google sign-in and protected test flows",
            "Translation, sentiment, and chat-style tasks",
            "Recharts analytics with language and task breakdowns",
          ].map((text, i) => (
            <motion.li
              key={text}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.32 + i * 0.06 }}
              className="rounded-2xl border border-ink-100 bg-white/80 p-4 text-sm text-ink-600 shadow-soft"
            >
              {text}
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </>
  );
}
