import careersRaw from "@/content/careers.json";
import { Career, CareersContent } from "@/types";

export const careersData = careersRaw as unknown as CareersContent;

export function listCareers(): Career[] {
  return Object.values(careersData);
}

export function getCareer(careerId: string): Career | undefined {
  return careersData[careerId];
}
