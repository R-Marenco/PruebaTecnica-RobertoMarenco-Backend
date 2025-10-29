import { PrismaClient } from "@prisma/client";
import { generateSalt, hashPassword } from "./helpers/generatePassword";
import crypto from "crypto";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create countries
  console.log("Creating countries...");
  await prisma.country.upsert({
    where: { code: "US" },
    update: {},
    create: { name: "United States", code: "US" },
  })

  await prisma.country.upsert({
    where: { code: "CA" },
    update: {},
    create: { name: "Canada", code: "CA" },
  });

  await prisma.country.upsert({
    where: { code: "SV" },
    update: {},
    create: { name: "El Salvador", code: "SV" },
  });

  // Create users
  console.log("Creating users...");
  let salt = generateSalt();
  let hash = hashPassword("securepassword", salt);
  await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      email: "user@example.com",
      name: "John Doe",
      username: "johndoe",
      password: hash,
      salt: salt,
      country: { connect: { code: "US" } },
    },
  });

  salt = generateSalt();
  hash = hashPassword("securepassword2", salt);
  await prisma.user.upsert({
    where: { email: "user2@example.com" },
    update: {},
    create: {
      email: "user2@example.com",
      name: "Jane Smith",
      username: "janesmith",
      password: hash,
      salt: salt,
      country: { connect: { code: "SV" } },
    },
  });

  console.log("Seeding completed.");
  console.log("Database seeded with initial data.");
  console.log("Users created:");
  console.log("Email: user@example.com | Password: securepassword");
  console.log("Email: user2@example.com | Password: securepassword2");
}

main().catch((e) => {
  console.error("Error during seeding:", e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});