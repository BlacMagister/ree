export const tiers = [
  "Bronze",
  "Bronze+",
  "Bronze++",
  "Silver",
  "Silver+",
  "Silver++",
  "Gold",
  "Gold+",
  "Gold++",
  "Platinum",
  "Platinum+",
  "Platinum++",
  "Diamond",
  "Diamond+",
  "Diamond++",
  "Gerhana",
  "Nebula",
  "Void",
  "Serafim",
  "Takdir",
];
export const weapons = ["Pedang", "Tombak", "Tongkat"];
export const items = [
  "Ramuan",
  "Pedang",
  "Zirah",
  "Cincin",
  "Sepatu",
  "Kristal",
] as const;
export type Item = (typeof items)[number];
