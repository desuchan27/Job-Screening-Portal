import { connection } from "next/server";
import { JobBoard } from "@/components/jobs/job-board";
import type { JobPosting } from "@/lib/types";
import { api } from "@/server/api-client";
import type { PublicJobSummary } from "@/server/api-contract";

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
    console.error("[jobs] could not load job postings:", error);
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 flex justify-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <h1 className="text-red-800 font-semibold mb-2">Job postings are unavailable</h1>
          <p className="text-red-600">Please try again in a few minutes.</p>
        </div>
      </main>
    );
  }

  return <JobBoard jobs={jobs} />;
}
