/**
 * Handles persistence of user activity to LocalStorage to provide "Memory" for the AI.
 */

const KEY = 'horizon_yt_history';

export interface HistoryItem {
  type: 'thumbnail' | 'title' | 'analysis' | 'ideation' | 'seo';
  summary: string;
  data: any;
  timestamp: number;
}

export const saveToHistory = (type: HistoryItem['type'], summary: string, data: any) => {
  try {
    const existing = getHistory();
    const newItem: HistoryItem = { type, summary, data, timestamp: Date.now() };
    // Keep last 20 items to avoid token limit issues in context
    const updated = [newItem, ...existing].slice(0, 20);
    localStorage.setItem(KEY, JSON.stringify(updated));
  } catch (error) {
    console.warn('Failed to save to history', error);
  }
};

export const getHistory = (): HistoryItem[] => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const getFormattedHistoryContext = (): string => {
  const history = getHistory();
  if (history.length === 0) return "No recent session activity.";
  
  return history.map(h => 
    `[${new Date(h.timestamp).toLocaleTimeString()}] User created/analyzed (${h.type}): ${h.summary}`
  ).join('\n');
};

export const clearHistory = () => {
  localStorage.removeItem(KEY);
};