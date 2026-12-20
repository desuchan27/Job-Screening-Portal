"use client";

import { X, Download } from "lucide-react";

interface FilePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  fileUrl: string;
  fileName: string;
  fileType: "pdf" | "image";
}

export function FilePreviewModal({
  isOpen,
  onClose,
  fileUrl,
  fileName,
  fileType,
}: FilePreviewModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-lg bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-900">{fileName}</h3>
          <div className="flex items-center gap-2">
            <a
              href={fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              download
              className="rounded-lg p-2 transition-colors hover:bg-gray-100"
            >
              <Download className="h-5 w-5 text-black" />
            </a>
            <button
              onClick={onClose}
              className="rounded-lg p-2 transition-colors hover:bg-gray-100"
            >
              <X className="h-5 w-5 text-black" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-gray-100 p-4">
          {fileType === "pdf" ? (
            <iframe
              src={fileUrl}
              className="h-full min-h-[600px] w-full rounded-lg bg-white"
              title={fileName}
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <img
                src={fileUrl}
                alt={fileName}
                className="max-h-full max-w-full rounded-lg object-contain"
              />
            </div>
          )}
        </div>

        <div className="flex items-center justify-end border-t border-gray-200 bg-gray-50 p-4">
          <a
            href={fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:underline"
          >
            Open in new tab
          </a>
        </div>
      </div>
    </div>
  );
}
