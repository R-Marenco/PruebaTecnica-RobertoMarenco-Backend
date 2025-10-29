import crypto from "crypto";

export const generateSalt = () => {
  // Generate a 16-byte random salt
  return crypto.randomBytes(16).toString("hex");
}

export const hashPassword = (password: string, salt: string) => {
  // Hash the password with the given salt using PBKDF2
  return crypto
    .pbkdf2Sync(password, salt, 1000, 64, "sha512")
    .toString("hex");
}