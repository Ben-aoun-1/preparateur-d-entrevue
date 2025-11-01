/**
 * Utility functions for the Interview Simulator
 */

// Calculate average score from an array of scores
export function calculateAverageScore(scores: (number | null)[]): number {
  const validScores = scores.filter((score): score is number => score !== null);
  if (validScores.length === 0) return 0;
  return validScores.reduce((sum, score) => sum + score, 0) / validScores.length;
}

// Get color class based on score (for Tailwind)
export function getScoreColor(score: number | null | undefined): string {
  if (!score) return 'text-gray-400';
  if (score >= 8) return 'text-green-600';
  if (score >= 6) return 'text-yellow-600';
  return 'text-red-600';
}

// Get background color class based on score
export function getScoreBgColor(score: number | null | undefined): string {
  if (!score) return 'bg-gray-100';
  if (score >= 8) return 'bg-green-100';
  if (score >= 6) return 'bg-yellow-100';
  return 'bg-red-100';
}

// Get score label (Excellent, Good, Needs Improvement)
export function getScoreLabel(score: number | null | undefined): string {
  if (!score) return 'Not Scored';
  if (score >= 8) return 'Excellent';
  if (score >= 6) return 'Good';
  return 'Needs Improvement';
}

// Format duration in seconds to MM:SS
export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Validate OpenAI API key format
export function isValidOpenAIKey(key: string): boolean {
  return key.startsWith('sk-') && key.length > 20;
}

// Retry async function with exponential backoff
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  baseDelay = 1000
): Promise<T> {
  let lastError: Error;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      if (i < maxRetries - 1) {
        const delay = baseDelay * Math.pow(2, i);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError!;
}

// Check if browser supports required features
export function checkBrowserSupport() {
  const support = {
    mediaRecorder: typeof window !== 'undefined' && 'MediaRecorder' in window,
    getUserMedia:
      typeof window !== 'undefined' &&
      navigator.mediaDevices &&
      'getUserMedia' in navigator.mediaDevices,
    audioContext:
      typeof window !== 'undefined' &&
      ('AudioContext' in window || 'webkitAudioContext' in window),
  };

  return support;
}

// Sanitize user input for display
export function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .trim();
}

// Truncate text with ellipsis
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}
