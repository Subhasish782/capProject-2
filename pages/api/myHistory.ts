import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "./auth/[...nextauth]";
import { connectDB, Submission } from "@/utils/db";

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
    const items = await Submission.find({ userId: session.user.id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    const mapped = items.map((r) => ({
      id: r._id.toString(),
      createdAt: r.createdAt,
      language: r.language,
      taskType: r.taskType,
      inputText: r.inputText,
      ratings: r.ratings,
      comment: r.comment,
    }));

    return res.status(200).json({ items: mapped });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Failed to load history" });
  }
}
