import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "./auth/[...nextauth]";
import { connectDB, Submission } from "@/utils/db";

function escapeCsv(value: string | number | undefined | null): string {
  const s = value == null ? "" : String(value);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const session = await getServerSession(req, res, authOptions);
  if (!session?.user?.id) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    await connectDB();
    const rows = await Submission.find({ userId: session.user.id })
      .sort({ createdAt: -1 })
      .lean();

    const header = [
      "createdAt",
      "language",
      "taskType",
      "inputText",
      "aiOutput",
      "comparisonOutput",
      "accuracy",
      "fluency",
      "cultural",
      "comment",
    ].join(",");

    const lines = rows.map((r) =>
      [
        escapeCsv(r.createdAt?.toISOString?.() ?? ""),
        escapeCsv(r.language),
        escapeCsv(r.taskType),
        escapeCsv(r.inputText),
        escapeCsv(r.aiOutput),
        escapeCsv(r.comparisonOutput),
        escapeCsv(r.ratings?.accuracy),
        escapeCsv(r.ratings?.fluency),
        escapeCsv(r.ratings?.cultural),
        escapeCsv(r.comment),
      ].join(",")
    );

    const csv = [header, ...lines].join("\r\n");

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="my-feedback-export.csv"'
    );
    return res.status(200).send("\uFEFF" + csv);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Export failed" });
  }
}
