// Default category set — also used as display names for the old app's
// untitled default categories during backup import.
export const DEFAULT_CATEGORIES: {
  name: string;
  type: "expense" | "income";
  icon: string;
  color: string;
  legacyUid?: string;
}[] = [
  { name: "Groceries", type: "expense", icon: "products", color: "#22c55e", legacyUid: "DefaultProducts" },
  { name: "Cafe & Restaurants", type: "expense", icon: "cafe", color: "#a16207", legacyUid: "DefaultCafe" },
  { name: "Transport", type: "expense", icon: "transport", color: "#0ea5e9", legacyUid: "DefaultTransport" },
  { name: "Home", type: "expense", icon: "home", color: "#8b5cf6", legacyUid: "DefaultHome" },
  { name: "Health", type: "expense", icon: "heart", color: "#ef4444", legacyUid: "DefaultHealth" },
  { name: "Sport", type: "expense", icon: "sport", color: "#14b8a6", legacyUid: "DefaultSport" },
  { name: "Leisure", type: "expense", icon: "purse", color: "#f59e0b", legacyUid: "DefaultLeisure" },
  { name: "Education", type: "expense", icon: "education", color: "#3b82f6", legacyUid: "DefaultEducation" },
  { name: "Family", type: "expense", icon: "family", color: "#ec4899", legacyUid: "DefaultFamily" },
  { name: "Presents", type: "expense", icon: "present", color: "#d946ef", legacyUid: "DefaultPresents" },
  { name: "Other", type: "expense", icon: "other", color: "#64748b", legacyUid: "other_expense" },
  { name: "Salary", type: "income", icon: "prepaid", color: "#16a34a", legacyUid: "DefaultSalary" },
  { name: "Gift", type: "income", icon: "present", color: "#e11d48", legacyUid: "DefaultPresent" },
  { name: "Interest", type: "income", icon: "bank", color: "#0891b2", legacyUid: "DefaultPercents" },
  { name: "Other income", type: "income", icon: "other", color: "#65a30d", legacyUid: "other_income" },
];
