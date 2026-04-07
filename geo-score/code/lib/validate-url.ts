import { z } from "zod";

const inputSchema = z.string().trim().min(1);

function isPrivateHostname(hostname: string) {
  const lower = hostname.toLowerCase();
  return (
    lower === "localhost" ||
    lower === "127.0.0.1" ||
    lower === "::1" ||
    lower.endsWith(".local")
  );
}

export function validateUrl(input: unknown) {
  const raw = inputSchema.parse(input);
  const url = new URL(raw);

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Only http and https URLs are supported.");
  }

  if (isPrivateHostname(url.hostname)) {
    throw new Error("Private or local URLs are not allowed.");
  }

  url.hash = "";

  return {
    normalizedUrl: url.toString(),
  };
}
