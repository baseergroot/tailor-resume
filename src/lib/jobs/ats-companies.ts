export interface AtsCompany {
  source: "greenhouse" | "lever" | "ashby";
  slug: string;
  name: string;
}

export const atsCompanies: AtsCompany[] = [
  { source: "greenhouse", slug: "stripe", name: "Stripe" },
  { source: "greenhouse", slug: "raycast", name: "Raycast" },
  { source: "greenhouse", slug: "notion", name: "Notion" },
  { source: "lever", slug: "bridgewater", name: "Bridgewater" },
  { source: "ashby", slug: "srcinc", name: "Src Inc" },
];