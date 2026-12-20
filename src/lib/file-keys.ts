// Upload results give a ufsUrl ("https://<app>.ufs.sh/f/<key>"); the API takes the key and builds URLs itself.
export function fileKeyFromUrl(url: string): string {
  return decodeURIComponent(new URL(url).pathname.split("/f/")[1] ?? "");
}
