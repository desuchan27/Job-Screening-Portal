import { connection } from "next/server";
import { JobBoard } from "@/components/jobs/job-board";
import type { JobPosting } from "@/types/job";
import { api, requestId } from "@/server/api-client";
import type { PublicJobSummary } from "@/server/api-contract";
import { logger } from "@/lib/logger";

function toJobPosting(job: PublicJobSummary): JobPosting {
  return {
    id: job.id,
    title: job.title,
    slug: job.slug,
    description: job.summary,
    status: job.isClosed ? "CLOSED" : "ACTIVE",
    deadline: job.deadline ? new Date(job.deadline) : null,
    created_by: null,
    created_at: new Date(job.postedAt),
    updated_at: new Date(job.postedAt),
    qualifications: job.qualifications,
  };
}

export default async function HomePage() {
  // Rendered per request: without this, the build's prerender attempt lands in the catch below and
  // logs a false outage.
  await connection();
  let jobs: JobPosting[];
  try {
    jobs = (await api.getJobs()).map(toJobPosting);
  } catch (error) {
    logger.error("jobs.load_failed", { requestId: await requestId(), error });
    return (
      <main className="mx-auto flex max-w-7xl justify-center px-4 py-24 sm:px-6 lg:px-8">
        <div className="max-w-md rounded-lg border border-red-200 bg-red-50 p-6">
          <h1 className="mb-2 font-semibold text-red-800">Job postings are unavailable</h1>
          <p className="text-red-600">Please try again in a few minutes.</p>
        </div>
      </main>
    );
  }

  return <JobBoard jobs={jobs} />;
}
