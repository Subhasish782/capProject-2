import Link from "next/link";
import { useSession, signIn, signOut } from "next-auth/react";
import { motion } from "framer-motion";

const navLink =
  "text-sm font-medium text-ink-600 transition-colors hover:text-accent-deep";

export function Navbar() {
  const { data: session, status } = useSession();

  return (
    <motion.header
      initial={{ y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-50 border-b border-ink-100/80 bg-white/75 backdrop-blur-md"
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="font-display text-lg font-semibold text-ink-900">
          AI × Indian Languages
        </Link>
        <nav className="flex items-center gap-6">
          <Link href="/" className={navLink}>
            Home
          </Link>
          {session && (
            <>
              <Link href="/test" className={navLink}>
                Test AI
              </Link>
              <Link href="/dashboard" className={navLink}>
                Dashboard
              </Link>
              <Link href="/profile" className={navLink}>
                Profile
              </Link>
            </>
          )}
          {status === "loading" ? (
            <span className="h-8 w-20 animate-pulse rounded-lg bg-ink-100" />
          ) : session ? (
            <div className="flex items-center gap-3">
              <motion.span
                layout
                className="hidden max-w-[160px] truncate text-xs text-ink-500 sm:inline"
              >
                {session.user?.name ?? session.user?.email}
              </motion.span>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="rounded-full border border-ink-200 bg-white px-4 py-1.5 text-sm font-medium text-ink-700 shadow-sm transition hover:border-accent hover:text-accent-deep"
              >
                Log out
              </motion.button>
            </div>
          ) : (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => signIn("google")}
              className="rounded-full bg-accent px-4 py-1.5 text-sm font-semibold text-white shadow-soft transition hover:bg-accent-deep"
            >
              Sign in with Google
            </motion.button>
          )}
        </nav>
      </div>
    </motion.header>
  );
}
