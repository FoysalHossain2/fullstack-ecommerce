import { Schema, model, type HydratedDocument } from "mongoose";

export type Role = "customer" | "admin";

export interface IUser {
  email: string;
  name: string;
  passwordHash: string;
  roles: Role[];
  status: "active" | "suspended";
  emailVerifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
export type UserDoc = HydratedDocument<IUser>;

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    passwordHash: { type: String, required: true, select: false },
    roles: { type: [String], enum: ["customer", "admin"], default: ["customer"] },
    status: { type: String, enum: ["active", "suspended"], default: "active" },
    emailVerifiedAt: Date,
  },
  { timestamps: true },
);

export const User = model<IUser>("User", userSchema);
