import { getRuntimeConfig } from "@/lib/redux/runtime-config";

export const getFileNameFromPath = (filePath?: unknown): string => {
  if (typeof filePath !== "string" || !filePath.trim()) return "";

  try {
    const cleaned = filePath.replace(/\/+$/, ""); // remove trailing slash
    const segments = cleaned.split("/");

    const len = segments.length;

    return len >= 2
      ? `${segments[len - 2]}/${segments[len - 1]}`
      : segments[len - 1] || "";
  } catch (err) {
    console.error("Error extracting file name:", err);
    return "";
  }
};

export const getImageUrl = (filePath?: unknown): any => {
  if (typeof filePath !== "string" || !filePath.trim()) {
    return "";
  }

  // If it's a local public asset (starts with /) or a full URL, return as is
  if (
    filePath.startsWith("/") ||
    filePath.startsWith("http://") ||
    filePath.startsWith("https://")
  ) {
    return filePath;
  }

  // Handle gs:// protocol by extracting the path after the bucket
  let path = filePath;
  if (filePath.startsWith("gs://")) {
    const parts = filePath.split("/");
    if (parts.length > 3) {
      path = parts.slice(3).join("/");
    }
  }

  const { cdnUrl } = getRuntimeConfig();
  const result = getFileNameFromPath(path);

  if (cdnUrl) {
    // If it was a gs:// URL, we want to use the full path after the bucket
    const finalPath = filePath.startsWith("gs://") ? path : result;
    // Ensure finalPath has leading slash if cdnUrl doesn't end with one,
    // or just ensure we return a clean absolute-looking path
    const separator =
      cdnUrl.endsWith("/") || finalPath.startsWith("/") ? "" : "/";
    return encodeURI(`${cdnUrl}${separator}${finalPath}`);
  }

  // Fallback: ensure relative paths are absolute (start with /)
  return result.startsWith("/") ? result : `/${result}`;
};

