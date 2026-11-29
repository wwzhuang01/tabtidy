const MB = 1024 ** 2;
const GB = 1024 ** 3;

export function summarizeOverview({ tabs = [], windows = [], tabGroups = {} } = {}) {
  const totalTabs = tabs.length;
  const sleepingTabs = tabs.reduce((count, tab) => count + Number(Boolean(tab?.discarded)), 0);
  const loadedTabs = totalTabs - sleepingTabs;
  const windowCount = windows.length;
  const groupCount = Object.keys(tabGroups ?? {}).length;
  return { totalTabs, loadedTabs, sleepingTabs, windowCount, groupCount };
}

export function summarizeMemory(info) {
  if (!info || !Number.isFinite(info.capacity) || info.capacity <= 0) return null;
  const totalBytes = info.capacity;
  const rawAvailable = Number.isFinite(info.availableCapacity) ? info.availableCapacity : 0;
  const availableBytes = Math.min(Math.max(0, rawAvailable), totalBytes);
  const usedBytes = totalBytes - availableBytes;
  const percent = Math.min(100, Math.max(0, Math.round((usedBytes / totalBytes) * 100)));
  const tone = percent >= 90 ? 'danger' : percent >= 75 ? 'warning' : 'normal';
  return { totalBytes, availableBytes, usedBytes, percent, tone };
}

function formatGigabytes(bytes) {
  const value = bytes / GB;
  return value >= 100 ? String(Math.round(value)) : String(Number(value.toFixed(1)));
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 MB';
  if (bytes >= GB) return `${formatGigabytes(bytes)} GB`;
  return `${Math.round(bytes / MB)} MB`;
}

export function formatMemoryPair(usedBytes, totalBytes) {
  if (!Number.isFinite(usedBytes) || !Number.isFinite(totalBytes) || totalBytes <= 0) return '';
  if (usedBytes >= GB && totalBytes >= GB) {
    return `${formatGigabytes(usedBytes)} / ${formatGigabytes(totalBytes)} GB`;
  }
  return `${formatBytes(usedBytes)} / ${formatBytes(totalBytes)}`;
}
