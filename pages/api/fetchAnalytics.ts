import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "./auth/[...nextauth]";
import { connectDB, Submission } from "@/utils/db";
import type { Highlights, LangAgg, TaskAgg } from "@/types/analytics";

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

    const byLanguage = await Submission.aggregate<LangAgg>([
      {
        $group: {
          _id: "$language",
          count: { $sum: 1 },
          avgAccuracy: { $avg: "$ratings.accuracy" },
          avgFluency: { $avg: "$ratings.fluency" },
          avgCultural: { $avg: "$ratings.cultural" },
        },
      },
      {
        $addFields: {
          avgOverall: {
            $avg: ["$avgAccuracy", "$avgFluency", "$avgCultural"],
          },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          language: "$_id",
          count: 1,
          avgAccuracy: { $round: ["$avgAccuracy", 2] },
          avgFluency: { $round: ["$avgFluency", 2] },
          avgCultural: { $round: ["$avgCultural", 2] },
          avgOverall: { $round: ["$avgOverall", 2] },
        },
      },
    ]);

    const byTask = await Submission.aggregate<TaskAgg>([
      {
        $group: {
          _id: "$taskType",
          count: { $sum: 1 },
          avgAccuracy: { $avg: "$ratings.accuracy" },
          avgFluency: { $avg: "$ratings.fluency" },
          avgCultural: { $avg: "$ratings.cultural" },
        },
      },
      {
        $addFields: {
          avgOverall: {
            $avg: ["$avgAccuracy", "$avgFluency", "$avgCultural"],
          },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          taskType: "$_id",
          count: 1,
          avgAccuracy: { $round: ["$avgAccuracy", 2] },
          avgFluency: { $round: ["$avgFluency", 2] },
          avgCultural: { $round: ["$avgCultural", 2] },
          avgOverall: { $round: ["$avgOverall", 2] },
        },
      },
    ]);

    const total = await Submission.countDocuments();

    const langNonEmpty = byLanguage.filter((r) => r.count > 0);
    const taskNonEmpty = byTask.filter((r) => r.count > 0);

    const bestLanguage =
      langNonEmpty.length > 0
        ? [...langNonEmpty].sort((a, b) => b.avgOverall - a.avgOverall)[0]
        : null;
    const worstLanguage =
      langNonEmpty.length > 0
        ? [...langNonEmpty].sort((a, b) => a.avgOverall - b.avgOverall)[0]
        : null;
    const bestTask =
      taskNonEmpty.length > 0
        ? [...taskNonEmpty].sort((a, b) => b.avgOverall - a.avgOverall)[0]
        : null;
    const worstTask =
      taskNonEmpty.length > 0
        ? [...taskNonEmpty].sort((a, b) => a.avgOverall - b.avgOverall)[0]
        : null;

    const highlights: Highlights = {
      bestLanguage,
      worstLanguage,
      bestTask,
      worstTask,
    };

    return res.status(200).json({
      total,
      byLanguage,
      byTask,
      highlights,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Failed to load analytics" });
  }
}
