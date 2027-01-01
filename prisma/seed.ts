import "dotenv/config";
import { db } from "../src/lib/db";
import { hashPassword } from "../src/lib/password";

const shops = [
  {
    id: "shop-a",
    name: "Demo Shop A",
    people: [
      { email: "manager@shop-a.test", name: "Alex Manager", role: "MANAGER" },
      { email: "tech1@shop-a.test", name: "Sam Tech", role: "EMPLOYEE" },
      { email: "tech2@shop-a.test", name: "Jordan Tech", role: "EMPLOYEE" },
    ],
  },
  {
    id: "shop-b",
    name: "Demo Shop B",
    people: [
      { email: "manager@shop-b.test", name: "Blair Manager", role: "MANAGER" },
      { email: "tech1@shop-b.test", name: "Casey Tech", role: "EMPLOYEE" },
    ],
  },
] as const;

async function main() {
  const password = process.env.SEED_PASSWORD;
  if (!password || password.length < 8) {
    throw new Error("Set SEED_PASSWORD in .env (at least 8 characters)");
  }

  // upsert = create if missing, otherwise update, so running twice is safe.
  for (const shop of shops) {
    await db.business.upsert({
      where: { id: shop.id },
      update: { name: shop.name },
      create: { id: shop.id, name: shop.name },
    });
    for (const person of shop.people) {
      const passwordHash = hashPassword(password);
      await db.user.upsert({
        where: { email: person.email },
        update: { passwordHash },
        create: { ...person, businessId: shop.id, passwordHash },
      });
    }
  }
  console.log("Seeded 2 shops and 5 users.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
