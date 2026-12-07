import { seedEquipment } from "prisma/seeds/equipment";
import { seedRaces } from "prisma/seeds/race";
import { seedRoles } from "prisma/seeds/role";

import { db } from "./db";
import { seedUsers } from "./user";

async function main() {
  await seedRoles();
  await seedUsers();
  await seedRaces();
  await seedEquipment();
}

main()
  .then(async () => {
    console.log("Seeding completed successfully.");
    await db.$disconnect();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error("Error during seeding:", error);
    await db.$disconnect();
    process.exit(1);
  });
