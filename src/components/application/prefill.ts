import { fileKeyFromUrl } from "@/lib/file-keys";
import { prefillApplication } from "@/server/actions/application";

export type PrefillResult = { dynamicFormValues: Record<string, string | string[]> };

export async function analyzeDocuments(
  fileUrls: string[],
  jobId: string,
  onExtractedData: (result: PrefillResult) => void,
  requirementId: string,
) {
  try {
    const documents = fileUrls
      .filter(Boolean)
      .map((url) => ({ requirementId, fileKey: fileKeyFromUrl(url) }));
    if (documents.length === 0) return;

    const result = await prefillApplication({ jobId, documents, mode: "all-groups" });
    // An empty result would still show the "we've pre-filled some fields" notice.
    if (result.ok && Object.keys(result.data.values).length > 0) {
      onExtractedData({ dynamicFormValues: result.data.values });
    }
  } catch {
    // Prefill is a convenience: if it fails, the applicant fills the form by hand.
  }
}
