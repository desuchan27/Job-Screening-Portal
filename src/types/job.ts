import type { ApplicationFormGroup } from "@/types/application";

export type JobStatus = "DRAFT" | "ACTIVE" | "CLOSED" | "ARCHIVED";

export interface JobPosting {
  id: string;
  title: string;
  slug: string;
  description: string;
  status: JobStatus;
  deadline: Date | null;
  created_by: string | null;
  created_at: Date;
  updated_at: Date;
  qualifications?: string[]; // Optional for backwards compatibility
  applicationFormSchema?: ApplicationFormGroup[];
}

export interface JobRequirement {
  id: string;
  name: string;
  is_mandatory?: boolean;
  isMandatory?: boolean; // Support Drizzle mapped output
  accepts_multiple?: boolean;
  acceptsMultiple?: boolean;
  file_type?: "image" | "pdf";
  fileType?: "image" | "pdf";
  file_types?: string | string[]; // Can be a JSON string from db or parsed array
  fileTypes?: string | string[];
  order: number;
}
