import type { Language, TaskType } from "./db";

const NLP_SERVER = process.env.NLP_SERVER_URL || "http://localhost:5000";

/**
 * Calls the Python NLP server that wraps the Capstone2 notebook pipeline:
 *   - cardiffnlp/twitter-xlm-roberta-base-sentiment for sentiment
 *   - deep-translator (Google Translate) for translation
 */
export async function getAiResponse(
  input: string,
  language: Language,
  taskType: TaskType
): Promise<string> {
  const endpointMap: Record<TaskType, string> = {
    Translation: "/translate",
    Sentiment: "/sentiment",
    Chat: "/chat",
  };

  const endpoint = endpointMap[taskType];
  if (!endpoint) {
    throw new Error(`Unknown task type: ${taskType}`);
  }

  const url = `${NLP_SERVER}${endpoint}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: input, language }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `NLP server error (${res.status})`);
  }

  const data = await res.json();

  // Format the response for display based on task type
  switch (taskType) {
    case "Translation":
      return formatTranslation(data, language);
    case "Sentiment":
      return formatSentiment(data);
    case "Chat":
      return data.chatResponse || formatSentiment(data);
    default:
      return JSON.stringify(data, null, 2);
  }
}

function formatTranslation(
  data: { originalText: string; language: string; englishTranslation: string },
  language: Language
): string {
  if (language === "English") {
    return (
      `📝 Cleaned Text:\n${data.originalText}\n\n` +
      `ℹ️ The input is already in English — no translation needed.`
    );
  }
  return (
    `📝 Original (${data.language}):\n${data.originalText}\n\n` +
    `🔄 English Translation:\n${data.englishTranslation}`
  );
}

function formatSentiment(data: {
  originalText: string;
  language: string;
  englishTranslation: string;
  predictedSentiment: string;
  confidenceScore: number;
}): string {
  const pct = (data.confidenceScore * 100).toFixed(1);
  return (
    `📝 Original (${data.language}):\n${data.originalText}\n\n` +
    `🔄 English Translation:\n${data.englishTranslation}\n\n` +
    `🎯 Sentiment: ${data.predictedSentiment}\n` +
    `📊 Confidence: ${pct}%`
  );
}
