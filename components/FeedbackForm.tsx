import { useState } from "react";
import { motion } from "framer-motion";

export type Ratings = {
  accuracy: number;
  fluency: number;
  cultural: number;
};

type Props = {
  onSubmit: (r: Ratings, comment: string) => Promise<void>;
  saving: boolean;
  error: string | null;
};

const labels: { key: keyof Ratings; label: string }[] = [
  { key: "accuracy", label: "Accuracy" },
  { key: "fluency", label: "Fluency" },
  { key: "cultural", label: "Cultural correctness" },
];

export function FeedbackForm({ onSubmit, saving, error }: Props) {
  const [ratings, setRatings] = useState<Ratings>({
    accuracy: 4,
    fluency: 4,
    cultural: 4,
  });
  const [comment, setComment] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await onSubmit(ratings, comment);
  }

  return (
    <motion.form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-ink-100 bg-white p-6 shadow-soft"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.4 }}
    >
      <h3 className="font-display text-lg font-semibold text-ink-900">
        Human feedback
      </h3>
      <p className="text-sm text-ink-500">
        Rate the AI output from 1 (poor) to 5 (excellent).
      </p>

      <div className="space-y-5">
        {labels.map(({ key, label }) => (
          <div key={key}>
            <div className="mb-2 flex justify-between text-sm">
              <span className="font-medium text-ink-700">{label}</span>
              <span className="text-accent-deep">{ratings[key]} / 5</span>
            </div>
            <StarRow
              value={ratings[key]}
              onChange={(v) => setRatings((r) => ({ ...r, [key]: v }))}
              disabled={saving}
            />
          </div>
        ))}
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-ink-700">
          Comments (optional)
        </label>
        <textarea
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          disabled={saving}
          placeholder="What worked or failed culturally or linguistically?"
          className="w-full rounded-xl border border-ink-200 bg-ink-50/50 px-4 py-3 text-sm outline-none transition focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/20 disabled:opacity-60"
        />
      </div>

      <motion.div
        initial={false}
        animate={error ? { opacity: 1, height: "auto" } : { opacity: 0, height: 0 }}
        className="overflow-hidden"
      >
        {error && (
          <p className="mb-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
      </motion.div>

      <motion.button
        type="submit"
        disabled={saving}
        whileHover={{ scale: saving ? 1 : 1.02 }}
        whileTap={{ scale: saving ? 1 : 0.98 }}
        className="w-full rounded-xl border border-accent/30 bg-accent/10 py-3 text-sm font-semibold text-accent-deep transition hover:bg-accent/20 disabled:opacity-50"
      >
        {saving ? "Saving…" : "Submit feedback"}
      </motion.button>
    </motion.form>
  );
}

function StarRow({
  value,
  onChange,
  disabled,
}: {
  value: number;
  onChange: (n: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex gap-2">
      {[1, 2, 3, 4, 5].map((n) => (
        <motion.button
          key={n}
          type="button"
          disabled={disabled}
          onClick={() => onChange(n)}
          whileHover={{ scale: disabled ? 1 : 1.12 }}
          whileTap={{ scale: disabled ? 1 : 0.92 }}
          className={`flex h-10 w-10 items-center justify-center rounded-lg text-lg transition ${
            n <= value
              ? "bg-accent text-white shadow-sm"
              : "bg-ink-100 text-ink-400 hover:bg-ink-200"
          } disabled:cursor-not-allowed disabled:opacity-60`}
          aria-label={`${n} stars`}
        >
          ★
        </motion.button>
      ))}
    </div>
  );
}
