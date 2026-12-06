import { Schema, model, type HydratedDocument } from "mongoose";

export type Role = "customer" | "admin";

export interface IUser {
  email: string;
  username?: string;
  name: string;
  passwordHash: string;
  roles: Role[];
  status: "active" | "suspended";
  emailVerifiedAt?: Date;
  verificationCodeHash?: string;
  verificationCodeExpiresAt?: Date;
  verificationAttempts?: number;
  createdAt: Date;
  updatedAt: Date;
}
export type UserDoc = HydratedDocument<IUser>;

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    username: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      maxlength: 60
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    passwordHash: {
      type: String,
      required: true,
      select: false
    },
    roles: {
      type: [String],
      enum: ["customer", "admin"],
      default: ["customer"]
    },
    status: {
      type: String,
      enum: ["active", "suspended"],
      default: "active"
    },
    emailVerifiedAt: Date,
    verificationCodeHash: { type: String, select: false },
    verificationCodeExpiresAt: { type: Date, select: false },
    verificationAttempts: { type: Number, default: 0, select: false },
  },
  { timestamps: true },
);

export const User = model<IUser>("User", userSchema);
