export function cleanText(text: string): string {
  return text.replace(/[*#_~`]/g, "").trim();
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}