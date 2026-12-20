import { fileKeyFromUrl } from "@/lib/file-keys";
import { removeUpload } from "@/server/actions/uploads";

export function toUrlList(value: string | string[] | null | undefined): string[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

// Files the applicant removed or replaced are deleted right away instead of waiting for the daily cleanup.
export function releaseRemovedUploads(
  previous: string | string[] | null | undefined,
  next: string | string[] | null,
) {
  const kept = new Set(toUrlList(next));
  for (const url of toUrlList(previous)) {
    if (!kept.has(url)) void removeUpload({ key: fileKeyFromUrl(url) });
  }
}

export function alertUploadError(
  error: Pick<Error, "message"> & { code: string },
  fallback: string,
) {
  alert(error.code === "FORBIDDEN" ? error.message : fallback);
}
