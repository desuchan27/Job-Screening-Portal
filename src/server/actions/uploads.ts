"use server";

import { z } from "zod";
import { forward } from "@/server/action-result";
import { api } from "@/server/api-client";
import { fileKeyParam } from "@/server/api-contract";

// Best effort: a file that can't be removed now is deleted by the daily cleanup once it's a day old.
export async function removeUpload(raw: { key: string }) {
  return forward(z.object({ key: fileKeyParam }), raw, ({ key }) => api.removeUpload(key));
}
