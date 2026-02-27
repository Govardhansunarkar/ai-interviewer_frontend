export function wait(ms: number): Promise<void> {
  return new Promise((res) => setTimeout(res, ms));
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}