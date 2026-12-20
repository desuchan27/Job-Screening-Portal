"use client";

import { alertUploadError } from "@/components/application/upload-helpers";
import { FilePreviewModal } from "@/components/ui/file-preview-modal";
import { useUploadThing } from "@/lib/uploadthing";
import type { JobRequirement } from "@/types/job";
import { CheckIcon,Eye,FileText,Upload,X } from "lucide-react";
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

  // Determine endpoint based on file type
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

  // Fallback to legacy fileType if file_types array is missing
  if (allowedTypes.length === 0 && fieldFileType) {
    allowedTypes = [fieldFileType];
  }

  const supportsPdf = allowedTypes.includes("pdf") || allowedTypes.length === 0; // default to pdf
  const supportsImage = allowedTypes.includes("image");

  const isMultiple = requirement.acceptsMultiple ?? requirement.accepts_multiple;

  // Generate label and accept props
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
        // Add to existing array
        const currentUrls = Array.isArray(value) ? value : [];
        const newUrls = result.map((r) => r.ufsUrl);
        onChange([...currentUrls, ...newUrls]);
        // Trigger completion for the last uploaded file (or all if we supported batched analysis)
        if (onUploadComplete && result.length > 0) {
           onUploadComplete(result[result.length - 1].ufsUrl);
        }
      } else {
        // Single file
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
          <span className="text-red-500 ml-1">*</span>
        ) : (
          <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
        )}
      </label>

      {/* Display uploaded files */}
      {isMultiple ? (
        // Multiple files display
        <div className="space-y-3">
          {/* Add Files Button - Always on top */}
          <label className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-gray-400 hover:bg-slate-50 transition-colors">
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
                <div className="w-5 h-5 border-2 border-slate-600 border-t-transparent rounded-full animate-spin" />
                <span className="text-sm text-slate-600">Uploading...</span>
              </>
            ) : (
              <>
                <Upload className="w-5 h-5 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">
                  {value && Array.isArray(value) && value.length > 0
                    ? "Add more files"
                    : "Click to upload files"}
                </span>
                <span className="text-xs text-slate-500 mt-1 block text-center">
                  {typeLabel} (Max 4MB)
                </span>
              </>
            )}
          </label>

          {/* List of uploaded files */}
          {Array.isArray(value) && value.length > 0 && (
            <div className="space-y-2">
              {value.map((url, index) => {
                // Extract filename from URL
                const filename = url.split("/").pop() || `File ${index + 1}`;

                return (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg hover:border-gray-300 transition-colors relative"
                  >
                    {/* Loading Overlay for Replace */}
                    {uploadingIndex === index && (
                      <div className="absolute inset-0 bg-white bg-opacity-95 rounded-lg flex items-center justify-center z-10">
                        <div className="text-center">
                          <div className="w-6 h-6 border-2 border-slate-600 border-t-transparent rounded-full animate-spin mb-1 mx-auto" />
                          <p className="text-xs text-slate-600">Uploading...</p>
                        </div>
                      </div>
                    )}
                    <FileText className="w-5 h-5 text-slate-600 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {requirement.name} {index + 1}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {filename}
                      </p>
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
                                const currentUrls = Array.isArray(value)
                                  ? value
                                  : [];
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
                        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-gray-700 bg-gray-100 rounded hover:bg-gray-200 transition-colors">
                          <Upload className="w-3 h-3" />
                          Change
                        </span>
                      </label>
                      <button
                        onClick={() => handlePreview(url)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-gray-700 bg-slate-50 rounded hover:bg-gray-100 transition-colors"
                        type="button"
                      >
                        <Eye className="w-3 h-3" />
                        Preview
                      </button>
                      <button
                        onClick={() => handleRemove(index)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-red-700 bg-red-50 rounded hover:bg-red-100 transition-colors"
                        type="button"
                      >
                        <X className="w-3 h-3" />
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
        // Single file display
        <>
          {typeof value === "string" && value ? (
            // Success State
            <div className="flex items-start gap-3 p-4 md:p-6 bg-white border border-slate-200 hover:border-black transition-all rounded-lg relative">
              {/* Loading Overlay for Reupload */}
              {isUploading && (
                <div className="absolute inset-0 bg-white bg-opacity-95 rounded-lg flex items-center justify-center z-10">
                  <div className="text-center">
                    <div className="w-8 h-8 border-4 border-slate-600 border-t-transparent rounded-full animate-spin mb-2 mx-auto" />
                    <p className="text-sm text-slate-600">Uploading new file...</p>
                  </div>
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-green-900 mb-2">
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
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-black rounded-md hover:bg-black/75 transition-colors">
                      <Upload className="w-3 h-3" />
                      Change File
                    </span>
                  </label>
                  <button
                    onClick={() => handlePreview(value)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                    type="button"
                  >
                    <Eye className="w-3 h-3" />
                    Preview
                  </button>
                </div>
              </div>
              <CheckIcon className="w-4 h-4 text-green-600 shrink-0" />
            </div>
          ) : (
            // Upload State
            <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-gray-400 hover:bg-slate-50 transition-colors">
              <input
                type="file"
                accept={acceptStr}
                onChange={handleFileSelect}
                className="hidden"
                disabled={isUploading}
              />
              {isUploading ? (
                <>
                  <div className="w-8 h-8 border-4 border-slate-600 border-t-transparent rounded-full animate-spin mb-2" />
                  <p className="text-sm text-slate-600">Uploading...</p>
                </>
              ) : (
                <>
                  <Upload className="w-8 h-8 text-gray-400 mb-2" />
                  <p className="text-sm font-medium text-gray-700">
                    Click to upload file
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {typeLabel} (Max 4MB)
                  </p>
                </>
              )}
            </label>
          )}
        </>
      )}

      {/* Preview Modal */}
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
