import { z } from "zod";

export const employeeSchema = z.object({
  userId: z.string().min(1, "User is required"),
  department: z.string().optional(),
  designation: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  salary: z.coerce.number().min(0).optional(),
});

export type EmployeeInput = z.infer<typeof employeeSchema>;
