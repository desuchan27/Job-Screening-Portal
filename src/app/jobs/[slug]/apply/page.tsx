import Link from "next/link";
import { notFound } from "next/navigation";
import { ApplicationForm } from "@/components/application/application-form";
import type { JobPosting, JobRequirement } from "@/types/job";
import { ApiError, api } from "@/server/api-client";
import type { PublicJobDetail } from "@/server/api-contract";

interface PageProps {
  params: Promise<{ slug: string }>;
}

// Prefill and submit wait on AI work in the admin app.
export const maxDuration = 60;

async function loadJob(slug: string): Promise<PublicJobDetail> {
  try {
    return await api.getJob(slug);
  } catch (error) {
    if (error instanceof ApiError && error.code === "NOT_FOUND") notFound();
    throw error;
  }
}

function toJobPosting(job: PublicJobDetail): JobPosting {
  return {
    id: job.id,
    title: job.title,
    slug: job.slug,
    description: job.description,
    status: job.isClosed ? "CLOSED" : "ACTIVE",
    deadline: job.deadline ? new Date(job.deadline) : null,
    created_by: null,
    created_at: new Date(job.postedAt),
    updated_at: new Date(job.postedAt),
    qualifications: job.qualifications,
    applicationFormSchema: job.formSchema,
  };
}

// The form reads both spellings in places; the snake_case ones drive the "Next" button's mandatory check.
function toRequirement(requirement: PublicJobDetail["documentRequirements"][number], order: number): JobRequirement {
  return {
    id: requirement.id,
    name: requirement.name,
    isMandatory: requirement.isMandatory,
    is_mandatory: requirement.isMandatory,
    acceptsMultiple: requirement.acceptsMultiple,
    accepts_multiple: requirement.acceptsMultiple,
    fileTypes: requirement.fileTypes,
    order,
  };
}

export default async function ApplyPage({ params }: PageProps) {
  const { slug } = await params;
  const job = await loadJob(slug);

  if (job.isClosed) {
    return (
      <div className="min-h-screen bg-linear-to-br flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Application Closed</h1>
          <p className="text-gray-600 mb-6">The application deadline for this position has passed.</p>
          <Link href="/" className="inline-block px-6 py-3 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
            View Other Positions
          </Link>
        </div>
      </div>
    );
  }

  return (
    <ApplicationForm
      job={toJobPosting(job)}
      qualifications={job.qualifications}
      requirements={job.documentRequirements.map(toRequirement)}
    />
  );
}
