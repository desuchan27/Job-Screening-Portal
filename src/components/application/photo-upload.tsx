"use client";

import { alertUploadError } from "@/components/application/upload-helpers";
import { FilePreviewModal } from "@/components/ui/file-preview-modal";
import { useUploadThing } from "@/lib/uploadthing";
import { CheckCircle2,Eye,Upload } from "lucide-react";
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
    <div className="flex flex-col gap-2 p-6 bg-slate-50 border border-slate-200 hover:border-black transition-all rounded-xl">
      <label className="text-left text-sm font-semibold text-gray-900">
        Applicant Photo (1x1 or 2x2)
        <span className="text-red-500 ml-1">*</span>
      </label>
      <p className="text-xs text-gray-700 mb-2">
        Please upload a recent 1x1 photo
      </p>

      {value ? (
        // Success State - Only show uploaded photo with actions
        <div className="flex items-center gap-4 p-4 bg-white rounded-lg border border-slate-200 hover:border-black transition-all relative">
          {/* Loading Overlay for Reupload */}
          {isUploading && (
            <div className="absolute inset-0 bg-white bg-opacity-95 rounded-lg flex items-center justify-center z-10">
              <div className="text-center">
                <div className="w-10 h-10 border-4 border-slate-600 border-t-transparent rounded-full animate-spin mb-3 mx-auto" />
                <p className="text-sm font-medium text-gray-700">
                  Uploading new photo...
                </p>
                <p className="text-xs text-slate-500 mt-1">Please wait</p>
              </div>
            </div>
          )}
          <div className="relative w-24 h-24 rounded-lg overflow-hidden">
            <img
              src={value}
              alt="Applicant"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <p className="text-sm font-semibold text-green-900">
                Photo uploaded successfully
              </p>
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
                <span className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-black rounded-md hover:bg-black/75 transition-colors">
                  <Upload className="w-3 h-3" />
                  Change Photo
                </span>
              </label>
              <button
                onClick={() => setShowPreview(true)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                type="button"
              >
                <Eye className="w-3 h-3" />
                Preview
              </button>
            </div>
          </div>
        </div>
      ) : (
        // Upload State
        <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-gray-400 hover:bg-slate-50 transition-colors bg-white">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            disabled={isUploading}
          />
          {isUploading ? (
            <>
              <div className="w-10 h-10 border-4 border-slate-600 border-t-transparent rounded-full animate-spin mb-3" />
              <p className="text-sm font-medium text-gray-700">
                Uploading your photo...
              </p>
              <p className="text-xs text-slate-500 mt-1">Please wait</p>
            </>
          ) : (
            <>
              <Upload className="w-10 h-10 text-gray-400 mb-3" />
              <p className="text-center text-sm font-semibold text-gray-900">
                Click to upload your photo
              </p>
              <p className="text-center text-xs text-slate-500 mt-1">
                Image files (Max 2MB)
              </p>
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
