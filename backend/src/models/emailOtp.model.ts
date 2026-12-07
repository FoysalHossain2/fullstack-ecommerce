import { Schema, model, type HydratedDocument } from "mongoose";

export type EmailOtpPurpose = "registration" | "login" | "booking";

export interface IEmailOtp {
  email: string;
  purpose: EmailOtpPurpose;
  codeHash: string;
  attempts: number;
  expireAt: Date;
  consumeAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type EmailOtpDoc = HydratedDocument<IEmailOtp>;

const emailOtpSchema = new Schema<IEmailOtp>(
  {
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    purpose: {
      type: String,
      enum: ["registration", "login", "booking"],
      default: "registration",
    },
    codeHash: {
      type: String,
      required: true,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    expireAt: {
      type: Date,
      required: true,
      index: { expires: 0 },
    },
    consumeAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

export const EmailOtp = model<IEmailOtp>("EmailOtp", emailOtpSchema);

export default EmailOtp;
