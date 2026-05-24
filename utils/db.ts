import mongoose, { Schema, type Model } from "mongoose";

export type Language = "English"|"Odia" | "Hindi" | "Bengali" | "Sanskrit";
export type TaskType = "Translation" | "Sentiment" | "Chat";

export interface ISubmission {
  userId: string;
  userEmail?: string;
  inputText: string;
  language: Language;
  taskType: TaskType;
  aiOutput: string;
  comparisonOutput?: string;
  ratings: {
    accuracy: number;
    fluency: number;
    cultural: number;
  };
  comment?: string;
  createdAt: Date;
}

const SubmissionSchema = new Schema<ISubmission>(
  {
    userId: { type: String, required: true, index: true },
    userEmail: { type: String },
    inputText: { type: String, required: true },
    language: {
      type: String,
      required: true,
      enum: ["English","Odia", "Hindi", "Bengali", "Sanskrit"],
    },
    taskType: {
      type: String,
      required: true,
      enum: ["Translation", "Sentiment", "Chat"],
    },
    aiOutput: { type: String, required: true },
    comparisonOutput: { type: String },
    ratings: {
      accuracy: { type: Number, required: true, min: 1, max: 5 },
      fluency: { type: Number, required: true, min: 1, max: 5 },
      cultural: { type: Number, required: true, min: 1, max: 5 },
    },
    comment: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const Submission: Model<ISubmission> =
  mongoose.models.Submission ||
  mongoose.model<ISubmission>("Submission", SubmissionSchema);

const MONGODB_URI = process.env.MONGODB_URI;

export async function connectDB(): Promise<void> {
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is not defined");
  }
  if (mongoose.connection.readyState >= 1) return;
  await mongoose.connect(MONGODB_URI);
}

export { Submission };
