
export function formatTimeAgo(timestamp?: number): string {
  if (!timestamp) return "";
  const diff = Date.now() - timestamp;
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return "~0seg";
  const min = Math.floor(sec / 60);
  if (min < 60) return `~${min}min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `~${h}h`;
  const d = Math.floor(h / 24);
  if (d === 1) return "ayer";
  if (d < 7) return `~${d}días`;
  const date = new Date(timestamp);
  return date.toLocaleDateString();
}