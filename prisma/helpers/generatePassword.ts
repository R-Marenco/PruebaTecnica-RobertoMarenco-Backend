import crypto from "crypto";

export const generateSalt = () => {
  return crypto.randomBytes(16).toString("hex");
}

export const hashPassword = (password: string, salt: string) => {
  return crypto
    .pbkdf2Sync(password, salt, 1000, 64, "sha512")
    .toString("hex");
}