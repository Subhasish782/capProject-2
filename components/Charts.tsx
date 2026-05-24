import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Highlights, LangAgg, TaskAgg } from "@/types/analytics";

const COLORS = ["#0d9488", "#14b8a6", "#5eead4", "#0f766e", "#115e59"];

type Props = {
  byLanguage: LangAgg[];
  byTask: TaskAgg[];
  highlights: Highlights;
  loading?: boolean;
};

export function Charts({ byLanguage, byTask, highlights, loading }: Props) {
  const langBar = useMemo(
    () =>
      byLanguage.map((r) => ({
        name: r.language,
        Overall: r.avgOverall,
        Accuracy: r.avgAccuracy,
        Fluency: r.avgFluency,
        Cultural: r.avgCultural,
        count: r.count,
      })),
    [byLanguage]
  );

  const taskPie = useMemo(
    () =>
      byTask.map((r, i) => ({
        name: r.taskType,
        value: r.count,
        fill: COLORS[i % COLORS.length],
      })),
    [byTask]
  );

  if (loading) {
    return (
      <div className="grid gap-6 lg:grid-cols-2">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="h-80 animate-pulse rounded-2xl bg-ink-100/80"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <HighlightCards highlights={highlights} />

      <div className="grid gap-8 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="rounded-2xl border border-ink-100 bg-white p-4 shadow-soft sm:p-6"
        >
          <h3 className="mb-4 font-display text-base font-semibold text-ink-900">
            Average ratings by language
          </h3>
          <div className="h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={langBar} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8ecf0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis domain={[0, 5]} tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #e8ecf0",
                    boxShadow: "0 8px 30px -12px rgba(15, 23, 42, 0.12)",
                  }}
                />
                <Legend />
                <Bar
                  dataKey="Overall"
                  fill="#0d9488"
                  radius={[6, 6, 0, 0]}
                  animationDuration={900}
                  animationEasing="ease-out"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="rounded-2xl border border-ink-100 bg-white p-4 shadow-soft sm:p-6"
        >
          <h3 className="mb-4 font-display text-base font-semibold text-ink-900">
            Submissions by task
          </h3>
          <div className="h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={taskPie}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={88}
                  paddingAngle={3}
                  animationDuration={1000}
                  animationEasing="ease-out"
                >
                  {taskPie.map((entry, index) => (
                    <Cell
                      key={`cell-${entry.name}`}
                      fill={entry.fill}
                      className="outline-none transition-opacity hover:opacity-85"
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #e8ecf0",
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.15 }}
        className="rounded-2xl border border-ink-100 bg-white p-4 shadow-soft sm:p-6"
      >
        <h3 className="mb-4 font-display text-base font-semibold text-ink-900">
          Dimension breakdown by task
        </h3>
        <div className="h-72 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={byTask.map((t) => ({
                name: t.taskType,
                Accuracy: t.avgAccuracy,
                Fluency: t.avgFluency,
                Cultural: t.avgCultural,
              }))}
              margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e8ecf0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#64748b" />
              <YAxis domain={[0, 5]} tick={{ fontSize: 12 }} stroke="#64748b" />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #e8ecf0",
                }}
              />
              <Legend />
              <Bar dataKey="Accuracy" stackId="a" fill="#0f766e" radius={[0, 0, 0, 0]} />
              <Bar dataKey="Fluency" stackId="a" fill="#14b8a6" radius={[0, 0, 0, 0]} />
              <Bar dataKey="Cultural" stackId="a" fill="#5eead4" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
}

function HighlightCards({ highlights }: { highlights: Highlights }) {
  const items: {
    title: string;
    row: LangAgg | TaskAgg | null;
    tone: "best" | "worst";
    kind: "lang" | "task";
  }[] = [
    {
      title: "Strongest language (avg overall)",
      row: highlights.bestLanguage,
      tone: "best",
      kind: "lang",
    },
    {
      title: "Needs attention (language)",
      row: highlights.worstLanguage,
      tone: "worst",
      kind: "lang",
    },
    {
      title: "Strongest task",
      row: highlights.bestTask,
      tone: "best",
      kind: "task",
    },
    {
      title: "Weakest task",
      row: highlights.worstTask,
      tone: "worst",
      kind: "task",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {items.map((item, i) => {
        const row = item.row;
        const label =
          row == null
            ? null
            : item.kind === "lang"
              ? (row as LangAgg).language
              : (row as TaskAgg).taskType;
        const score = row?.avgOverall ?? "—";
        return (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 380,
              damping: 24,
              delay: i * 0.05,
            }}
            className={`rounded-2xl border p-4 ${
              item.tone === "best"
                ? "border-teal-200 bg-teal-50/80"
                : "border-amber-200 bg-amber-50/80"
            }`}
          >
            <p className="text-xs font-medium uppercase tracking-wide text-ink-500">
              {item.title}
            </p>
            <p className="mt-2 font-display text-lg font-semibold text-ink-900">
              {row ? label : "No data yet"}
            </p>
            {row && (
              <p className="mt-1 text-sm text-ink-600">
                Avg overall: <strong>{score}</strong> · n={row.count}
              </p>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
