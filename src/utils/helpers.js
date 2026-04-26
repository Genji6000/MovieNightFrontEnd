/**
 * Formats a date into a human-readable string.
 * @param {string|Date} date
 * @returns {string} e.g. "April 24, 2026"
 */
export function formatDate(date) {
  if (!date) return 'Unknown date';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Returns a relative time string.
 * @param {string|Date} date
 * @returns {string} e.g. "2 days ago"
 */
export function timeAgo(date) {
  if (!date) return '';
  const seconds = Math.floor((Date.now() - new Date(date)) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 2592000) return `${Math.floor(seconds / 86400)}d ago`;
  return formatDate(date);
}

/**
 * Extracts a clean error message from an Axios error response.
 * @param {Error} error - Axios error object
 * @returns {string}
 */
export function getErrorMessage(error) {
  return error?.response?.data?.message || error?.message || 'Something went wrong. Please try again.';
}
