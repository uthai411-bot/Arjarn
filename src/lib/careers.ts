import careersRaw from "@/content/careers.json";
import { Career, CareersContent } from "@/types";

export const careersData = careersRaw as unknown as CareersContent;

export function listCareers(): Career[] {
  return Object.values(careersData);
}

export function getCareer(careerId: string): Career | undefined {
  return careersData[careerId];
}

/**
 * Dream Jobs City (Botopia game) job id → Career Journey career id. Data only: add a line when a new
 * job or career appears. Used in the parent area to suggest a journey career from the Career Fair
 * favourite; a mapping to a career that is not in careers.json is ignored.
 */
export const JOB_TO_JOURNEY_CAREER: Record<string, string> = {
  doctor: "doctor",
  chemist: "scientist",
  physicist: "scientist",
  scientist: "scientist",
  programmer: "it_engineer",
};

/** The journey career a Dream Jobs job points to, if that career exists. */
export function journeyCareerForJob(jobId: string): Career | undefined {
  const id = JOB_TO_JOURNEY_CAREER[jobId];
  return id ? getCareer(id) : undefined;
}
