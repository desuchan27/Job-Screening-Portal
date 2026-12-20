"use client";

import { Calendar } from "lucide-react";
import type { JobPosting } from "@/types/job";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";

interface JobCardProps {
  job: JobPosting;
  showApplyButton?: boolean;
  showDescription?: boolean;
  qualifications?: string[];
}

export function JobCard({
  job,
  showApplyButton = true,
  showDescription = false,
  qualifications,
}: JobCardProps) {
  const now = new Date();
  const phtOffset = 8 * 60; // PHT is UTC+8
  const localOffset = now.getTimezoneOffset();
  const phtTime = new Date(now.getTime() + (phtOffset + localOffset) * 60 * 1000);
  const today = new Date(phtTime.getFullYear(), phtTime.getMonth(), phtTime.getDate());

  const deadlineDate = job.deadline ? new Date(job.deadline) : null;
  const deadlineDay = deadlineDate
    ? new Date(deadlineDate.getFullYear(), deadlineDate.getMonth(), deadlineDate.getDate())
    : null;

  const daysUntilDeadline = deadlineDay
    ? Math.floor((deadlineDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    : null;

  const isToday = daysUntilDeadline === 0;
  const isBeforeToday = daysUntilDeadline !== null && daysUntilDeadline < 0;
  const showCountdown =
    daysUntilDeadline !== null && daysUntilDeadline >= 0 && daysUntilDeadline <= 5;

  const formattedDeadline = job.deadline
    ? new Date(job.deadline).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "No deadline";

  // isPastDeadline is true only when it's the day AFTER the deadline (daysUntilDeadline < 0)
  const isPastDeadline = isBeforeToday;

  // If job is ACTIVE but past deadline, treat it as CLOSED
  const effectiveStatus = job.status === "ACTIVE" && isPastDeadline ? "CLOSED" : job.status;
  const canApply = effectiveStatus === "ACTIVE";

  const displayQualifications = qualifications || job.qualifications;

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 transition-all duration-300 hover:border-black hover:shadow-xl">
      <div className="absolute top-4 right-4">
        <StatusBadge status={effectiveStatus} />
      </div>

      <h3 className="mb-3 pr-20 text-2xl font-bold text-gray-900 transition-colors">{job.title}</h3>

      {showDescription && job.description && (
        <div className="mb-4">
          <p className="text-sm leading-relaxed text-gray-600">{job.description}</p>
        </div>
      )}

      <div className="mb-4">
        {displayQualifications && displayQualifications.length > 0 ? (
          <ul className="space-y-1 text-gray-600">
            {displayQualifications.map((qual, index) => (
              <li key={index} className="flex items-start gap-2 text-sm">
                <span className="text-accent text-sm">•</span>
                <span>{qual}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-600 italic">No qualifications listed</p>
        )}
      </div>

      <div className="mt-auto flex flex-col border-t border-slate-200 pt-[1rem]">
        <div
          className={`flex items-center justify-center gap-2 text-sm ${showApplyButton ? "mb-4" : ""} mt-auto ${
            isToday
              ? "font-bold text-red-600"
              : isBeforeToday
                ? "font-bold text-gray-400 line-through"
                : showCountdown
                  ? "font-bold text-orange-600"
                  : "text-gray-500"
          }`}
        >
          <Calendar className="h-4 w-4" />
          <span>
            Deadline: {formattedDeadline}
            {showCountdown && (
              <span className="ml-1">
                (
                {isToday
                  ? "TODAY"
                  : `${daysUntilDeadline} day${daysUntilDeadline === 1 ? "" : "s"}`}
                )
              </span>
            )}
          </span>
        </div>
        {showApplyButton && (
          <>
            {canApply ? (
              <a href={`/jobs/${job.slug}/apply`} className="block">
                <Button variant="primary" className="w-full">
                  Apply Now
                </Button>
              </a>
            ) : (
              <Button variant="outlined" disabled className="w-full">
                Not Available
              </Button>
            )}
          </>
        )}
      </div>

      <div className="absolute inset-0 -z-10 bg-linear-to-br from-blue-50 to-purple-50 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
    </div>
  );
}
