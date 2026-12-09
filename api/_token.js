// Finds the Blob token even if Vercel added a prefix to its name.
export function blobToken() {
  if (process.env.BLOB_READ_WRITE_TOKEN) return process.env.BLOB_READ_WRITE_TOKEN;
  const hit = Object.entries(process.env).find(([k, v]) => k.endsWith('BLOB_READ_WRITE_TOKEN') && v);
  return hit ? hit[1] : undefined;
}
export function blobVarNames() {
  return Object.keys(process.env).filter((k) => k.toUpperCase().includes('BLOB'));
}
