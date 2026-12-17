"use client";

import { alertUploadError } from "@/components/application/upload-helpers";
import { FilePreviewModal } from "@/components/ui/file-preview-modal";
import { useUploadThing } from "@/lib/uploadthing";
import type { JobRequirement } from "@/types/job";
import { CheckIcon, Eye, FileText, Upload, X } from "lucide-react";
import { useState } from "react";

export interface DynamicFileUploadProps {
  requirement: JobRequirement;
  value: string | string[] | undefined;
  onChange: (value: string | string[]) => void;
  onUploadComplete?: (url: string) => void;
}

export function DynamicFileUpload({
  requirement,
  value,
  onChange,
  onUploadComplete,
}: DynamicFileUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  const fieldFileType = requirement.fileType || requirement.file_type;
  let allowedTypes: string[] = [];
  const rawFileTypes = requirement.fileTypes || requirement.file_types;
  if (typeof rawFileTypes === "string") {
    try {
      allowedTypes = JSON.parse(rawFileTypes);
    } catch {
      allowedTypes = [];
    }
  } else if (Array.isArray(rawFileTypes)) {
    allowedTypes = rawFileTypes;
  }

  if (allowedTypes.length === 0 && fieldFileType) {
    allowedTypes = [fieldFileType];
  }

  const supportsPdf = allowedTypes.includes("pdf") || allowedTypes.length === 0; // default to pdf
  const supportsImage = allowedTypes.includes("image");

  const isMultiple = requirement.acceptsMultiple ?? requirement.accepts_multiple;

  let typeLabel = "PDF";
  let acceptStr = ".pdf";
  if (supportsPdf && supportsImage) {
    typeLabel = "PDF or Image";
    acceptStr = "image/*,.pdf";
  } else if (supportsImage && !supportsPdf) {
    typeLabel = "Image";
    acceptStr = "image/*";
  }

  const { startUpload } = useUploadThing("requirementDocument", {
    onUploadError: (error) => alertUploadError(error, "Failed to upload file. Please try again."),
  });

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setIsUploading(true);
    try {
      const result = await startUpload(files);
      if (!result) return;

      if (isMultiple) {
        const currentUrls = Array.isArray(value) ? value : [];
        const newUrls = result.map((r) => r.ufsUrl);
        onChange([...currentUrls, ...newUrls]);
        // Trigger completion for the last uploaded file (or all if we supported batched analysis)
        if (onUploadComplete && result.length > 0) {
          onUploadComplete(result[result.length - 1].ufsUrl);
        }
      } else {
        onChange(result[0].ufsUrl);
        if (onUploadComplete) {
          onUploadComplete(result[0].ufsUrl);
        }
      }
    } catch (error) {
      console.error("Upload error:", error);
      alert("Failed to upload file. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  // Removing only forgets the file; owned server-side deletion arrives with the upload registry (API-08).
  const handleRemove = (index?: number) => {
    if (isMultiple && typeof index === "number") {
      const currentUrls = Array.isArray(value) ? value : [];
      onChange(currentUrls.filter((_, i) => i !== index));
    } else if (typeof value === "string") {
      onChange(isMultiple ? [] : "");
    }
  };

  const handlePreview = (url: string) => {
    setPreviewUrl(url);
    setShowPreview(true);
  };

  const isReqMandatory = requirement.isMandatory ?? requirement.is_mandatory;

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-gray-700">
        {requirement.name}
        {isReqMandatory ? (
          <span className="ml-1 text-red-500">*</span>
        ) : (
          <span className="ml-1 text-xs font-normal text-gray-400">(optional)</span>
        )}
      </label>

      {isMultiple ? (
        <div className="space-y-3">
          {/* Add Files Button - Always on top */}
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 p-4 transition-colors hover:border-gray-400 hover:bg-slate-50">
            <input
              type="file"
              accept={acceptStr}
              multiple
              onChange={handleFileSelect}
              className="hidden"
              disabled={isUploading}
            />
            {isUploading ? (
              <>
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-600 border-t-transparent" />
                <span className="text-sm text-slate-600">Uploading...</span>
              </>
            ) : (
              <>
                <Upload className="h-5 w-5 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">
                  {value && Array.isArray(value) && value.length > 0
                    ? "Add more files"
                    : "Click to upload files"}
                </span>
                <span className="mt-1 block text-center text-xs text-slate-500">
                  {typeLabel} (Max 4MB)
                </span>
              </>
            )}
          </label>

          {Array.isArray(value) && value.length > 0 && (
            <div className="space-y-2">
              {value.map((url, index) => {
                const filename = url.split("/").pop() || `File ${index + 1}`;

                return (
                  <div
                    key={index}
                    className="relative flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3 transition-colors hover:border-gray-300"
                  >
                    {uploadingIndex === index && (
                      <div className="bg-opacity-95 absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-white">
                        <div className="text-center">
                          <div className="mx-auto mb-1 h-6 w-6 animate-spin rounded-full border-2 border-slate-600 border-t-transparent" />
                          <p className="text-xs text-slate-600">Uploading...</p>
                        </div>
                      </div>
                    )}
                    <FileText className="h-5 w-5 shrink-0 text-slate-600" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900">
                        {requirement.name} {index + 1}
                      </p>
                      <p className="truncate text-xs text-slate-500">{filename}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          accept={acceptStr}
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;

                            setUploadingIndex(index);
                            setIsUploading(true);
                            try {
                              const result = await startUpload([file]);
                              if (result && result[0]) {
                                const currentUrls = Array.isArray(value) ? value : [];
                                const newUrls = [...currentUrls];
                                newUrls[index] = result[0].ufsUrl;
                                onChange(newUrls);

                                if (onUploadComplete) {
                                  onUploadComplete(result[0].ufsUrl);
                                }
                              }
                            } catch (error) {
                              console.error("Upload error:", error);
                              alert("Failed to upload file. Please try again.");
                            } finally {
                              setIsUploading(false);
                              setUploadingIndex(null);
                            }
                          }}
                          className="hidden"
                          disabled={isUploading}
                        />
                        <span className="inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-200">
                          <Upload className="h-3 w-3" />
                          Change
                        </span>
                      </label>
                      <button
                        onClick={() => handlePreview(url)}
                        className="inline-flex items-center gap-1 rounded bg-slate-50 px-2 py-1 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-100"
                        type="button"
                      >
                        <Eye className="h-3 w-3" />
                        Preview
                      </button>
                      <button
                        onClick={() => handleRemove(index)}
                        className="inline-flex items-center gap-1 rounded bg-red-50 px-2 py-1 text-xs font-medium text-red-700 transition-colors hover:bg-red-100"
                        type="button"
                      >
                        <X className="h-3 w-3" />
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <>
          {typeof value === "string" && value ? (
            // Success State
            <div className="relative flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-4 transition-all hover:border-black md:p-6">
              {isUploading && (
                <div className="bg-opacity-95 absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-white">
                  <div className="text-center">
                    <div className="mx-auto mb-2 h-8 w-8 animate-spin rounded-full border-4 border-slate-600 border-t-transparent" />
                    <p className="text-sm text-slate-600">Uploading new file...</p>
                  </div>
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="mb-2 text-sm font-semibold text-green-900">
                  File uploaded successfully
                </p>
                <div className="flex gap-2">
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      accept={acceptStr}
                      onChange={handleFileSelect}
                      className="hidden"
                      disabled={isUploading}
                    />
                    <span className="inline-flex items-center gap-1 rounded-md bg-black px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-black/75">
                      <Upload className="h-3 w-3" />
                      Change File
                    </span>
                  </label>
                  <button
                    onClick={() => handlePreview(value)}
                    className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-200"
                    type="button"
                  >
                    <Eye className="h-3 w-3" />
                    Preview
                  </button>
                </div>
              </div>
              <CheckIcon className="h-4 w-4 shrink-0 text-green-600" />
            </div>
          ) : (
            // Upload State
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 p-6 transition-colors hover:border-gray-400 hover:bg-slate-50">
              <input
                type="file"
                accept={acceptStr}
                onChange={handleFileSelect}
                className="hidden"
                disabled={isUploading}
              />
              {isUploading ? (
                <>
                  <div className="mb-2 h-8 w-8 animate-spin rounded-full border-4 border-slate-600 border-t-transparent" />
                  <p className="text-sm text-slate-600">Uploading...</p>
                </>
              ) : (
                <>
                  <Upload className="mb-2 h-8 w-8 text-gray-400" />
                  <p className="text-sm font-medium text-gray-700">Click to upload file</p>
                  <p className="mt-1 text-xs text-slate-500">{typeLabel} (Max 4MB)</p>
                </>
              )}
            </label>
          )}
        </>
      )}

      {showPreview && previewUrl && (
        <FilePreviewModal
          isOpen={showPreview}
          onClose={() => setShowPreview(false)}
          fileUrl={previewUrl}
          fileName={requirement.name}
          fileType={previewUrl.match(/\.(jpg|jpeg|png|webp|gif)/i) ? "image" : "pdf"}
        />
      )}
    </div>
  );
}
