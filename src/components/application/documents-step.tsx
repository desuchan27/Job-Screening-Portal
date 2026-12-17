"use client";

import { ApplicantImageUpload } from "@/components/application/photo-upload";
import { PrefillResult,analyzeDocuments } from "@/components/application/prefill";
import { DynamicFileUpload } from "@/components/application/requirement-upload";
import { releaseRemovedUploads } from "@/components/application/upload-helpers";
import type { Step1Data } from "@/types/application";
import type { JobRequirement } from "@/types/job";

interface DocumentsStepProps {
  data: Step1Data;
  updateData: (data: Partial<Step1Data>) => void;
  requirements: JobRequirement[];
  jobId: string;
  onExtractedData: (result: PrefillResult) => void;
  onPrefillLoadingEvent?: (event: "start" | "end") => void;
}

// startUpload reports failures through onUploadError instead of throwing. FORBIDDEN carries the server's message (the applicant session expired).
export function DocumentsStep({
  data,
  updateData,
  requirements,
  jobId,
  onExtractedData,
  onPrefillLoadingEvent,
}: DocumentsStepProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[1rem] xl:text-[1.5rem] font-bold text-gray-900 mb-2 xl:mb-4">
          Upload Required Documents
        </h2>
        <p className="text-[0.875rem] text-slate-600">
          Please upload all required documents. Files marked with <span className="text-red-500">*</span> are
          mandatory.
        </p>
      </div>

      {/* Applicant Photo - Always first */}
      <ApplicantImageUpload
        value={data.applicantImage}
        onChange={(url) => {
          releaseRemovedUploads(data.applicantImage, url);
          updateData({ applicantImage: url });
        }}
      />

      {/* Dynamic Requirements */}
      {requirements.map((requirement) => (
        <DynamicFileUpload
          key={requirement.id}
          requirement={requirement}
          value={data.requirements[requirement.id]}
          onChange={(value) => {
            releaseRemovedUploads(data.requirements[requirement.id], value);
            updateData({
              requirements: {
                ...data.requirements,
                [requirement.id]: value,
              },
            });
          }}
          onUploadComplete={(url) => {
             if (
               requirement.name.toLowerCase().includes("resume") ||
               requirement.name.toLowerCase().includes("cv") ||
               requirement.name.toLowerCase().includes("curriculum vitae")
             ) {
                onPrefillLoadingEvent?.("start");
                void analyzeDocuments([url], jobId, onExtractedData, requirement.id)
                  .finally(() => {
                    onPrefillLoadingEvent?.("end");
                  });
             }
          }}
        />
      ))}
    </div>
  );
}

// Applicant Image Upload Component
