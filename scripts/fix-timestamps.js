// Script to fix timestamps that were stored as strings instead of proper BSON Date objects
// This converts string dates back to proper ISODate and sets missing ones to now()

const { PrismaClient } = require("../generated/prisma");

async function fixTimestamps() {
  const prisma = new PrismaClient();
  const now = new Date();

  const collections = [
    "User",
    "Company",
    "Employee",
    "Category",
    "Product",
    "Customer",
    "SalesOrder",
    "SalesOrderItem",
  ];

  try {
    for (const collection of collections) {
      // Step 1: Fix null/missing createdAt — set to now as proper Date
      await prisma.$runCommandRaw({
        update: collection,
        updates: [
          {
            q: { $or: [{ createdAt: null }, { createdAt: { $exists: false } }] },
            u: { $set: { createdAt: { $date: now.toISOString() } } },
            multi: true,
          },
        ],
      });

      // Step 2: Fix createdAt stored as string — convert to proper Date
      await prisma.$runCommandRaw({
        update: collection,
        updates: [
          {
            q: { createdAt: { $type: "string" } },
            u: [{ $set: { createdAt: { $toDate: "$createdAt" } } }],
            multi: true,
          },
        ],
      });

      // Step 3: Fix null/missing updatedAt
      await prisma.$runCommandRaw({
        update: collection,
        updates: [
          {
            q: { $or: [{ updatedAt: null }, { updatedAt: { $exists: false } }] },
            u: { $set: { updatedAt: { $date: now.toISOString() } } },
            multi: true,
          },
        ],
      });

      // Step 4: Fix updatedAt stored as string
      await prisma.$runCommandRaw({
        update: collection,
        updates: [
          {
            q: { updatedAt: { $type: "string" } },
            u: [{ $set: { updatedAt: { $toDate: "$updatedAt" } } }],
            multi: true,
          },
        ],
      });

      console.log(`✅ ${collection}: timestamps fixed`);
    }

    console.log("\n🎉 All timestamp fields converted to proper BSON Dates!");
  } catch (error) {
    console.error("Error fixing timestamps:", error);
  } finally {
    await prisma.$disconnect();
  }
}

fixTimestamps();
