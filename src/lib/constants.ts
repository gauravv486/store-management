export const APP_NAME = "MiniERP";
export const APP_DESCRIPTION = "Enterprise Resource Planning System";

export const ITEMS_PER_PAGE = 10;

export const DEPARTMENTS = [
  "Engineering",
  "Marketing",
  "Sales",
  "Human Resources",
  "Finance",
  "Operations",
  "Support",
  "Design",
] as const;

export const DESIGNATIONS = [
  "Intern",
  "Junior",
  "Associate",
  "Senior",
  "Lead",
  "Manager",
  "Director",
  "VP",
  "CXO",
] as const;

export const UNITS = [
  "pcs",
  "kg",
  "g",
  "l",
  "ml",
  "m",
  "cm",
  "box",
  "pack",
  "pair",
  "set",
  "dozen",
] as const;

export const ORDER_STATUS_COLORS: Record<string, string> = {
  draft: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  confirmed: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  processing: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
  completed: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  cancelled: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
};
