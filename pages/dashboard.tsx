import Head from "next/head";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Charts } from "@/components/Charts";
import type { AnalyticsResponse } from "@/types/analytics";

const emptyAnalytics: AnalyticsResponse = {
  total: 0,
  byLanguage: [],
  byTask: [],
  highlights: {
    bestLanguage: null,
    worstLanguage: null,
    bestTask: null,
    worstTask: null,
  },
};

export default function DashboardPage() {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/fetchAnalytics");
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (!cancelled) setError(json.error ?? "Failed to load analytics");
          return;
        }
        if (!cancelled) setData(json as AnalyticsResponse);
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

  const payload = data ?? emptyAnalytics;

  return (
    <>
      <Head>
        <title>Analytics dashboard</title>
      </Head>

      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <motion.h1
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-display text-3xl font-bold text-ink-950"
            >
              Analytics dashboard
            </motion.h1>
            <p className="mt-2 text-ink-600">
              Aggregated human ratings across languages and tasks. Highlights
              show best and weakest areas by average overall score.
            </p>
          </div>
          <Link
            href="/profile"
            className="text-sm font-medium text-accent-deep hover:underline"
          >
            Your history &amp; CSV export →
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-flex rounded-2xl border border-ink-100 bg-white px-5 py-3 shadow-soft"
        >
          <span className="text-sm text-ink-500">Total submissions</span>
          <span className="ml-3 font-display text-2xl font-bold text-ink-900">
            {loading ? "…" : payload.total}
          </span>
        </motion.div>

        <AnimateError message={error} />

        {!loading && payload.total === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-dashed border-ink-200 bg-white/60 px-6 py-16 text-center text-ink-600"
          >
            <p className="font-medium text-ink-800">No feedback yet</p>
            <p className="mt-2 text-sm">
              Complete a test on the{" "}
              <Link href="/test" className="text-accent-deep underline">
                AI test
              </Link>{" "}
              page to populate charts.
            </p>
          </motion.div>
        ) : (
          <Charts
            byLanguage={payload.byLanguage}
            byTask={payload.byTask}
            highlights={payload.highlights}
            loading={loading}
          />
        )}
      </div>
    </>
  );
}

function AnimateError({ message }: { message: string | null }) {
  return (
    <motion.div
      initial={false}
      animate={message ? { opacity: 1, height: "auto" } : { opacity: 0, height: 0 }}
      className="overflow-hidden"
    >
      {message && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {message}
        </p>
      )}
    </motion.div>
  );
}
