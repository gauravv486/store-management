import { PrismaClient } from "../generated/prisma";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...\n");

  // 1. Create Super Admin
  const hashedPassword = await bcrypt.hash("admin123", 10);
  const superAdmin = await prisma.user.upsert({
    where: { email: "admin@minierp.com" },
    update: {},
    create: {
      name: "Super Admin",
      email: "admin@minierp.com",
      username: "superadmin",
      password: hashedPassword,
      role: "super_admin",
    },
  });
  console.log("✅ Super Admin created:", superAdmin.email);

  // 2. Create Companies
  const company1 = await prisma.company.upsert({
    where: { slug: "acme-corp" },
    update: {},
    create: {
      name: "Acme Corporation",
      slug: "acme-corp",
      email: "info@acme.com",
      phone: "+91 98765 43210",
      address: "123 Business Park, Mumbai",
      currency: "INR",
    },
  });
  console.log("✅ Company created:", company1.name);

  const company2 = await prisma.company.upsert({
    where: { slug: "globex-inc" },
    update: {},
    create: {
      name: "Globex Industries",
      slug: "globex-inc",
      email: "hello@globex.com",
      phone: "+91 87654 32109",
      address: "456 Tech Hub, Bangalore",
      currency: "INR",
    },
  });
  console.log("✅ Company created:", company2.name);

  // 3. Create Company Admin
  const adminPassword = await bcrypt.hash("password123", 10);
  const companyAdmin = await prisma.user.upsert({
    where: { email: "admin@acme.com" },
    update: {},
    create: {
      name: "Rahul Sharma",
      email: "admin@acme.com",
      username: "rahul",
      password: adminPassword,
      role: "company_admin",
      companyId: company1.id,
    },
  });
  console.log("✅ Company Admin created:", companyAdmin.email);

  // 4. Create Manager & Employee
  const mgr = await prisma.user.upsert({
    where: { email: "manager@acme.com" },
    update: {},
    create: {
      name: "Priya Patel",
      email: "manager@acme.com",
      username: "priya",
      password: adminPassword,
      role: "manager",
      companyId: company1.id,
    },
  });

  const emp = await prisma.user.upsert({
    where: { email: "employee@acme.com" },
    update: {},
    create: {
      name: "Amit Kumar",
      email: "employee@acme.com",
      username: "amit",
      password: adminPassword,
      role: "employee",
      companyId: company1.id,
    },
  });
  console.log("✅ Manager and Employee created");

  // 5. Create Employee Profiles
  const empProfileExists = await prisma.employee.findUnique({ where: { userId: companyAdmin.id } });
  if (!empProfileExists) {
    await prisma.employee.create({
      data: {
        employeeId: "EMP-0001",
        userId: companyAdmin.id,
        companyId: company1.id,
        department: "Engineering",
        designation: "Director",
        phone: "+91 98765 43210",
        salary: 150000,
      },
    });
  }

  const mgrProfileExists = await prisma.employee.findUnique({ where: { userId: mgr.id } });
  if (!mgrProfileExists) {
    await prisma.employee.create({
      data: {
        employeeId: "EMP-0002",
        userId: mgr.id,
        companyId: company1.id,
        department: "Sales",
        designation: "Manager",
        phone: "+91 87654 32109",
        salary: 80000,
      },
    });
  }

  const empProfileExists2 = await prisma.employee.findUnique({ where: { userId: emp.id } });
  if (!empProfileExists2) {
    await prisma.employee.create({
      data: {
        employeeId: "EMP-0003",
        userId: emp.id,
        companyId: company1.id,
        department: "Sales",
        designation: "Associate",
        phone: "+91 76543 21098",
        salary: 40000,
      },
    });
  }
  console.log("✅ Employee profiles created");

  // 6. Create Categories
  const cat1 = await prisma.category.upsert({
    where: { slug_companyId: { slug: "electronics", companyId: company1.id } },
    update: {},
    create: {
      name: "Electronics",
      slug: "electronics",
      companyId: company1.id,
    },
  });
  const cat2 = await prisma.category.upsert({
    where: { slug_companyId: { slug: "clothing", companyId: company1.id } },
    update: {},
    create: {
      name: "Clothing",
      slug: "clothing",
      companyId: company1.id,
    },
  });
  const cat3 = await prisma.category.upsert({
    where: { slug_companyId: { slug: "accessories", companyId: company1.id } },
    update: {},
    create: {
      name: "Accessories",
      slug: "accessories",
      companyId: company1.id,
    },
  });
  console.log("✅ Categories created");

  // 7. Create Products
  const productsData = [
    { name: "Wireless Mouse", sku: "WM-001", price: 899, costPrice: 500, stock: 150, categoryId: cat1.id },
    { name: "Mechanical Keyboard", sku: "MK-001", price: 3499, costPrice: 2000, stock: 75, categoryId: cat1.id },
    { name: "USB-C Hub", sku: "UH-001", price: 1599, costPrice: 900, stock: 200, categoryId: cat1.id },
    { name: "Cotton T-Shirt", sku: "CT-001", price: 499, costPrice: 200, stock: 500, categoryId: cat2.id },
    { name: "Denim Jeans", sku: "DJ-001", price: 1299, costPrice: 600, stock: 300, categoryId: cat2.id },
    { name: "Leather Belt", sku: "LB-001", price: 799, costPrice: 350, stock: 100, categoryId: cat3.id },
    { name: "Sunglasses", sku: "SG-001", price: 1999, costPrice: 800, stock: 50, categoryId: cat3.id },
    { name: "Laptop Stand", sku: "LS-001", price: 2499, costPrice: 1400, stock: 3, categoryId: cat1.id, minStock: 10 },
  ];

  for (const p of productsData) {
    await prisma.product.create({
      data: {
        ...p,
        companyId: company1.id,
        unit: "pcs",
        minStock: p.minStock || 5,
      },
    });
  }
  console.log("✅ Products created");

  // 8. Create Customers
  const customersData = [
    { name: "Rajesh Industries", email: "rajesh@industries.com", phone: "+91 98765 00001", city: "Mumbai", state: "Maharashtra", gstin: "27AALCR5678E1ZV" },
    { name: "Neha Enterprises", email: "neha@enterprises.com", phone: "+91 98765 00002", city: "Delhi", state: "Delhi" },
    { name: "Kumar Traders", email: "kumar@traders.com", phone: "+91 98765 00003", city: "Chennai", state: "Tamil Nadu" },
    { name: "Patel & Sons", phone: "+91 98765 00004", city: "Ahmedabad", state: "Gujarat", gstin: "24AALCP1234F1ZW" },
  ];

  const createdCustomers = [];
  for (const c of customersData) {
    const customer = await prisma.customer.create({
      data: { ...c, companyId: company1.id },
    });
    createdCustomers.push(customer);
  }
  console.log("✅ Customers created");

  // 9. Create some Sales Orders
  const allProducts = await prisma.product.findMany({
    where: { companyId: company1.id },
    take: 5,
  });

  for (let i = 0; i < 5; i++) {
    const customer = createdCustomers[i % createdCustomers.length];
    const product1 = allProducts[i % allProducts.length];
    const product2 = allProducts[(i + 1) % allProducts.length];
    const qty1 = Math.floor(Math.random() * 5) + 1;
    const qty2 = Math.floor(Math.random() * 3) + 1;
    const subtotal = product1.price * qty1 + product2.price * qty2;
    const tax = Math.round(subtotal * 0.18);
    const total = subtotal + tax;

    const statuses = ["draft", "confirmed", "processing", "completed", "completed"] as const;

    const order = await prisma.salesOrder.create({
      data: {
        orderNumber: `SO-2526-${1000 + i}`,
        customerId: customer.id,
        userId: companyAdmin.id,
        companyId: company1.id,
        status: statuses[i],
        subtotal,
        tax,
        discount: 0,
        total,
        items: {
          create: [
            {
              productId: product1.id,
              quantity: qty1,
              unitPrice: product1.price,
              total: product1.price * qty1,
            },
            {
              productId: product2.id,
              quantity: qty2,
              unitPrice: product2.price,
              total: product2.price * qty2,
            },
          ],
        },
      },
    });
  }
  console.log("✅ Sales orders created");

  console.log("\n🎉 Seeding completed!\n");
  console.log("Login credentials:");
  console.log("  Super Admin: admin@minierp.com / admin123");
  console.log("  Company Admin: admin@acme.com / password123");
  console.log("  Manager: manager@acme.com / password123");
  console.log("  Employee: employee@acme.com / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
