import Head from "next/head";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";

type HistoryItem = {
  id: string;
  createdAt: string;
  language: string;
  taskType: string;
  inputText: string;
  ratings: { accuracy: number; fluency: number; cultural: number };
  comment?: string;
};

export default function ProfilePage() {
  const { data: session } = useSession();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/myHistory");
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (!cancelled) setError(json.error ?? "Failed to load");
          return;
        }
        if (!cancelled) setItems(json.items ?? []);
      } catch {
        if (!cancelled) setError("Network error");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <Head>
        <title>Your profile &amp; history</title>
      </Head>

      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="font-display text-3xl font-bold text-ink-950">
            Profile
          </h1>
          <p className="mt-2 text-ink-600">
            Signed in as{" "}
            <strong className="text-ink-800">
              {session?.user?.email ?? session?.user?.name}
            </strong>
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="flex flex-wrap gap-3"
        >
          <a
            href="/api/exportCsv"
            download
            className="inline-flex items-center rounded-full bg-accent px-5 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-accent-deep"
          >
            Export my feedback (CSV)
          </a>
          <Link
            href="/test"
            className="inline-flex items-center rounded-full border border-ink-200 bg-white px-5 py-2 text-sm font-semibold text-ink-800"
          >
            New test
          </Link>
        </motion.div>

        {error && (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <section>
          <h2 className="font-display text-xl font-semibold text-ink-900">
            Recent ratings
          </h2>
          {loading ? (
            <div className="mt-4 space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-24 animate-pulse rounded-2xl bg-ink-100/80"
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <p className="mt-4 text-ink-600">
              No submissions yet.{" "}
              <Link href="/test" className="text-accent-deep underline">
                Run a test
              </Link>
              .
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {items.map((row, i) => (
                <motion.li
                  key={row.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="rounded-2xl border border-ink-100 bg-white p-4 shadow-soft"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-500">
                    <span>{new Date(row.createdAt).toLocaleString()}</span>
                    <span className="rounded-full bg-ink-100 px-2 py-0.5 text-ink-700">
                      {row.language}
                    </span>
                    <span className="rounded-full bg-teal-50 px-2 py-0.5 text-accent-deep">
                      {row.taskType}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-ink-800">
                    {row.inputText}
                  </p>
                  <p className="mt-2 text-sm text-ink-600">
                    A {row.ratings.accuracy} · F {row.ratings.fluency} · C{" "}
                    {row.ratings.cultural}
                  </p>
                  {row.comment && (
                    <p className="mt-2 text-sm italic text-ink-500">
                      “{row.comment}”
                    </p>
                  )}
                </motion.li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
