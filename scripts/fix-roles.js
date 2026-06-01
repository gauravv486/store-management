// Script to fix legacy role values in MongoDB
// Updates any users with role "admin" to "super_admin"

const { PrismaClient } = require("../generated/prisma");

async function fixRoles() {
  // Use raw MongoDB access to bypass Prisma enum validation
  const prisma = new PrismaClient();
  
  try {
    // Use raw MongoDB commands to find and fix invalid role values
    const result = await prisma.$runCommandRaw({
      update: "User",
      updates: [
        {
          q: { role: "admin" },
          u: { $set: { role: "super_admin" } },
          multi: true,
        },
      ],
    });
    
    console.log("Fix result:", JSON.stringify(result, null, 2));
    console.log("✅ All 'admin' roles have been updated to 'super_admin'");
    
    // Also fix any other non-standard role values
    const result2 = await prisma.$runCommandRaw({
      update: "User",
      updates: [
        {
          q: { role: { $nin: ["super_admin", "company_admin", "manager", "employee"] } },
          u: { $set: { role: "employee" } },
          multi: true,
        },
      ],
    });
    
    console.log("Cleanup result:", JSON.stringify(result2, null, 2));
    console.log("✅ All non-standard roles have been normalized");
    
  } catch (error) {
    console.error("Error fixing roles:", error);
  } finally {
    await prisma.$disconnect();
  }
}

fixRoles();
