import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "./auth/[...nextauth]";
import { connectDB, Submission, type Language, type TaskType } from "@/utils/db";
import { getAiResponse } from "@/utils/aiApi";

type Ratings = { accuracy: number; fluency: number; cultural: number };

type GenerateBody = {
  step: "generate";
  inputText: string;
  language: Language;
  taskType: TaskType;
  fetchComparison?: boolean;
};

type SaveBody = {
  step: "save";
  inputText: string;
  language: Language;
  taskType: TaskType;
  aiOutput: string;
  comparisonOutput?: string | null;
  ratings: Ratings;
  comment?: string;
};

type Body = GenerateBody | SaveBody;

function validRatings(r: Ratings): boolean {
  const nums = [r.accuracy, r.fluency, r.cultural];
  return nums.every((n) => Number.isInteger(n) && n >= 1 && n <= 5);
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const session = await getServerSession(req, res, authOptions);
  if (!session?.user?.id) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const body = req.body as Body;
  const langs: Language[] = ["English","Odia", "Hindi", "Bengali", "Sanskrit"];
  const tasks: TaskType[] = ["Translation", "Sentiment", "Chat"];

  if (body.step === "generate") {
    const { inputText, language, taskType, fetchComparison } = body;
    if (!inputText?.trim()) {
      return res.status(400).json({ error: "Input text is required" });
    }
    if (!langs.includes(language) || !tasks.includes(taskType)) {
      return res.status(400).json({ error: "Invalid language or task" });
    }
    try {
      const aiOutput = await getAiResponse(
        inputText.trim(),
        language,
        taskType
      );
      let comparisonOutput: string | undefined;
      if (fetchComparison) {
        comparisonOutput = await getAiResponse(
          inputText.trim(),
          language,
          taskType
        );
      }
      return res.status(200).json({
        aiOutput,
        comparisonOutput: comparisonOutput ?? null,
      });
    } catch (e) {
      console.error(e);
      return res.status(500).json({ error: "AI generation failed" });
    }
  }

  if (body.step === "save") {
    const {
      inputText,
      language,
      taskType,
      aiOutput,
      comparisonOutput,
      ratings,
      comment,
    } = body;
    if (!inputText?.trim() || !aiOutput?.trim()) {
      return res.status(400).json({ error: "Input and AI output are required" });
    }
    if (!langs.includes(language) || !tasks.includes(taskType)) {
      return res.status(400).json({ error: "Invalid language or task" });
    }
    if (!ratings || !validRatings(ratings)) {
      return res.status(400).json({
        error: "Ratings must be integers from 1 to 5 for each dimension",
      });
    }
    try {
      await connectDB();
      const doc = await Submission.create({
        userId: session.user.id,
        userEmail: session.user.email ?? undefined,
        inputText: inputText.trim(),
        language,
        taskType,
        aiOutput: aiOutput.trim(),
        comparisonOutput: comparisonOutput?.trim() || undefined,
        ratings,
        comment: comment?.trim() || undefined,
      });
      return res.status(201).json({ id: doc._id.toString(), ok: true });
    } catch (e) {
      console.error(e);
      return res.status(500).json({ error: "Failed to save submission" });
    }
  }

  return res.status(400).json({ error: "Invalid step" });
}
