import Head from "next/head";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { InputForm } from "@/components/InputForm";
import { FeedbackForm, type Ratings } from "@/components/FeedbackForm";
import { useToast } from "@/components/Toast";
import type { Language, TaskType } from "@/utils/db";

export default function TestPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [inputText, setInputText] = useState("");
  const [language, setLanguage] = useState<Language>("Hindi");
  const [taskType, setTaskType] = useState<TaskType>("Translation");
  const [aiOutput, setAiOutput] = useState<string | null>(null);
  const [comparisonOutput, setComparisonOutput] = useState<string | null>(null);

  async function handleGenerate(payload: {
    inputText: string;
    language: Language;
    taskType: TaskType;
    fetchComparison: boolean;
  }) {
    setGenError(null);
    setLoading(true);
    setAiOutput(null);
    setComparisonOutput(null);
    setInputText(payload.inputText);
    setLanguage(payload.language);
    setTaskType(payload.taskType);
    try {
      const res = await fetch("/api/submitInput", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          step: "generate",
          inputText: payload.inputText,
          language: payload.language,
          taskType: payload.taskType,
          fetchComparison: payload.fetchComparison,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setGenError(data.error ?? "Something went wrong");
        return;
      }
      setAiOutput(data.aiOutput ?? "");
      setComparisonOutput(data.comparisonOutput ?? null);
    } catch {
      setGenError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleFeedback(ratings: Ratings, comment: string) {
    if (!aiOutput) return;
    setSaveError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/submitInput", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          step: "save",
          inputText,
          language,
          taskType,
          aiOutput,
          comparisonOutput: comparisonOutput || undefined,
          ratings,
          comment,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSaveError(data.error ?? "Could not save feedback");
        return;
      }
      showToast("Feedback saved. Thank you!", "success");
      setAiOutput(null);
      setComparisonOutput(null);
    } catch {
      setSaveError("Network error. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Head>
        <title>AI test | Indian languages</title>
      </Head>

      <div className="mx-auto max-w-3xl">
        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-3xl font-bold text-ink-950"
        >
          AI input testing
        </motion.h1>
        <p className="mt-2 text-ink-600">
          Choose a language and task, then run the AI model. The system uses
          a multilingual sentiment model and Google Translate to analyze your input.
        </p>

        <div className="mt-8 space-y-8">
          <InputForm onGenerate={handleGenerate} loading={loading} error={genError} />

          <AnimatePresence>
            {aiOutput != null && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
                className="space-y-4"
              >
                <OutputCard title="Primary AI output" content={aiOutput} />
                {comparisonOutput ? (
                  <OutputCard title="Comparison run" content={comparisonOutput} />
                ) : null}
              </motion.div>
            )}
          </AnimatePresence>

          {aiOutput != null && (
            <FeedbackForm
              onSubmit={handleFeedback}
              saving={saving}
              error={saveError}
            />
          )}
        </div>
      </div>
    </>
  );
}

function OutputCard({ title, content }: { title: string; content: string }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card"
    >
      <h3 className="text-sm font-semibold text-accent-deep">{title}</h3>
      <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap font-sans text-sm text-ink-800">
        {content}
      </pre>
    </motion.article>
  );
}
