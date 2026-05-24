import { useState } from "react";
import { motion } from "framer-motion";
import type { Language, TaskType } from "@/utils/db";

const languages: Language[] = ["English","Odia", "Hindi", "Bengali", "Sanskrit"];
const tasks: TaskType[] = ["Translation", "Sentiment", "Chat"];

type Props = {
  onGenerate: (payload: {
    inputText: string;
    language: Language;
    taskType: TaskType;
    fetchComparison: boolean;
  }) => Promise<void>;
  loading: boolean;
  error: string | null;
};

export function InputForm({ onGenerate, loading, error }: Props) {
  const [inputText, setInputText] = useState("");
  const [language, setLanguage] = useState<Language>("Hindi");
  const [taskType, setTaskType] = useState<TaskType>("Translation");
  const [compare, setCompare] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await onGenerate({
      inputText,
      language,
      taskType,
      fetchComparison: compare,
    });
  }

  return (
    <motion.form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-ink-100 bg-white p-6 shadow-soft"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div>
        <label className="mb-2 block text-sm font-medium text-ink-700">
          Your text
        </label>
        <motion.div
          whileFocus={{ scale: 1.005 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          className="relative"
        >
          <textarea
            required
            rows={5}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={loading}
            placeholder=" "
            className="peer w-full rounded-xl border border-ink-200 bg-ink-50/50 px-4 pb-3 pt-6 text-ink-900 outline-none transition focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/20 disabled:opacity-60"
          />
          <span className="pointer-events-none absolute left-4 top-3 text-sm text-ink-400 transition-all peer-focus:top-2 peer-focus:text-xs peer-focus:text-accent-deep peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-xs">
            Paste or type text to evaluate…
          </span>
        </motion.div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-ink-700">
            Language
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            disabled={loading}
            className="w-full rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:opacity-60"
          >
            {languages.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-ink-700">
            Task
          </label>
          <select
            value={taskType}
            onChange={(e) => setTaskType(e.target.value as TaskType)}
            disabled={loading}
            className="w-full rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:opacity-60"
          >
            {tasks.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-600">
        <input
          type="checkbox"
          checked={compare}
          onChange={(e) => setCompare(e.target.checked)}
          disabled={loading}
          className="h-4 w-4 rounded border-ink-300 text-accent focus:ring-accent"
        />
        Compare two AI runs (side-by-side outputs)
      </label>

      <AnimateError message={error} />

      <motion.button
        type="submit"
        disabled={loading || !inputText.trim()}
        whileHover={{ scale: loading ? 1 : 1.02 }}
        whileTap={{ scale: loading ? 1 : 0.98 }}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-accent-deep disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            Running AI…
          </>
        ) : (
          "Run AI"
        )}
      </motion.button>
    </motion.form>
  );
}

function AnimateError({ message }: { message: string | null }) {
  return (
    <motion.div
      initial={false}
      animate={
        message
          ? { opacity: 1, height: "auto", marginTop: 0 }
          : { opacity: 0, height: 0, marginTop: -8 }
      }
      className="overflow-hidden"
    >
      {message && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {message}
        </p>
      )}
    </motion.div>
  );
}
