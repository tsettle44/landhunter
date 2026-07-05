export const usd = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);

export const miles = (n: number) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(n);

export const gradeColor = (grade: string): string => {
  if (grade.startsWith("A")) return "text-emerald-400";
  if (grade.startsWith("B")) return "text-sky-400";
  if (grade.startsWith("C")) return "text-amber-400";
  return "text-rose-400";
};

export const scoreColor = (s: number): string => {
  if (s >= 80) return "bg-emerald-500";
  if (s >= 70) return "bg-sky-500";
  if (s >= 60) return "bg-amber-500";
  return "bg-rose-500";
};
