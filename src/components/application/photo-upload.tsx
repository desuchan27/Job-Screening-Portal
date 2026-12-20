"use client";

import { alertUploadError } from "@/components/application/upload-helpers";
import { FilePreviewModal } from "@/components/ui/file-preview-modal";
import { useUploadThing } from "@/lib/uploadthing";
import { CheckCircle2, Eye, Upload } from "lucide-react";
import { useState } from "react";

export interface ApplicantImageUploadProps {
  value: string | null;
  onChange: (url: string | null) => void;
}

export function ApplicantImageUpload({ value, onChange }: ApplicantImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const { startUpload } = useUploadThing("applicantPhoto", {
    onUploadError: (error) => alertUploadError(error, "Failed to upload photo. Please try again."),
  });

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const result = await startUpload([file]);
      if (result && result[0]) {
        onChange(result[0].ufsUrl);
      }
    } catch (error) {
      console.error("Upload error:", error);
      alert("Failed to upload photo. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 p-6 transition-all hover:border-black">
      <label className="text-left text-sm font-semibold text-gray-900">
        Applicant Photo (1x1 or 2x2)
        <span className="ml-1 text-red-500">*</span>
      </label>
      <p className="mb-2 text-xs text-gray-700">Please upload a recent 1x1 photo</p>

      {value ? (
        // Success State - Only show uploaded photo with actions
        <div className="relative flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-4 transition-all hover:border-black">
          {isUploading && (
            <div className="bg-opacity-95 absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-white">
              <div className="text-center">
                <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-slate-600 border-t-transparent" />
                <p className="text-sm font-medium text-gray-700">Uploading new photo...</p>
                <p className="mt-1 text-xs text-slate-500">Please wait</p>
              </div>
            </div>
          )}
          <div className="relative h-24 w-24 overflow-hidden rounded-lg">
            <img src={value} alt="Applicant" className="h-full w-full object-cover" />
          </div>
          <div className="flex-1">
            <div className="mb-2 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              <p className="text-sm font-semibold text-green-900">Photo uploaded successfully</p>
            </div>
            <div className="flex gap-2">
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  disabled={isUploading}
                />
                <span className="inline-flex items-center gap-1 rounded-md bg-black px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-black/75">
                  <Upload className="h-3 w-3" />
                  Change Photo
                </span>
              </label>
              <button
                onClick={() => setShowPreview(true)}
                className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-200"
                type="button"
              >
                <Eye className="h-3 w-3" />
                Preview
              </button>
            </div>
          </div>
        </div>
      ) : (
        // Upload State
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-white p-8 transition-colors hover:border-gray-400 hover:bg-slate-50">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            disabled={isUploading}
          />
          {isUploading ? (
            <>
              <div className="mb-3 h-10 w-10 animate-spin rounded-full border-4 border-slate-600 border-t-transparent" />
              <p className="text-sm font-medium text-gray-700">Uploading your photo...</p>
              <p className="mt-1 text-xs text-slate-500">Please wait</p>
            </>
          ) : (
            <>
              <Upload className="mb-3 h-10 w-10 text-gray-400" />
              <p className="text-center text-sm font-semibold text-gray-900">
                Click to upload your photo
              </p>
              <p className="mt-1 text-center text-xs text-slate-500">Image files (Max 2MB)</p>
            </>
          )}
        </label>
      )}

      {showPreview && value && (
        <FilePreviewModal
          isOpen={showPreview}
          onClose={() => setShowPreview(false)}
          fileUrl={value}
          fileName="Applicant Photo"
          fileType="image"
        />
      )}
    </div>
  );
}

// Dynamic File Upload Component
