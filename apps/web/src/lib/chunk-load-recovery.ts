export function isChunkLoadError(error: unknown): boolean {
  const message = getErrorMessage(error);
  return /ChunkLoadError|Loading chunk .+ failed|Loading CSS chunk .+ failed/.test(message);
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "string") {
    return error;
  }

  if (error && typeof error === "object" && "message" in error && typeof error.message === "string") {
    return error.message;
  }

  return "";
}
