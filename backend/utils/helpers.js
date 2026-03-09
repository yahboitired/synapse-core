/**
 * SYNAPSE CORE - Utility Helpers
 * Common utility functions for the backend
 */

/**
 * Format a date to ISO string
 * @param {Date|string} date - Date to format
 * @returns {string} ISO formatted date string
 */
function formatDate(date) {
  const d = date instanceof Date ? date : new Date(date);
  return d.toISOString();
}

/**
 * Generate a unique ID with prefix
 * @param {string} prefix - ID prefix
 * @returns {string} Unique ID
 */
function generateId(prefix = 'id') {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 5);
  return `${prefix}-${timestamp}-${random}`;
}

/**
 * Deep clone an object
 * @param {any} obj - Object to clone
 * @returns {any} Cloned object
 */
function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Sleep for a specified duration
 * @param {number} ms - Milliseconds to sleep
 * @returns {Promise<void>}
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Retry a function with exponential backoff
 * @param {Function} fn - Function to retry
 * @param {number} maxRetries - Maximum number of retries
 * @param {number} delay - Initial delay in milliseconds
 * @returns {Promise<any>}
 */
async function retryWithBackoff(fn, maxRetries = 3, delay = 1000) {
  let lastError;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const waitTime = delay * Math.pow(2, i);
      await sleep(waitTime);
    }
  }
  
  throw lastError;
}

/**
 * Debounce a function
 * @param {Function} fn - Function to debounce
 * @param {number} delay - Debounce delay in milliseconds
 * @returns {Function}
 */
function debounce(fn, delay) {
  let timeoutId;
  return function(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), delay);
  };
}

/**
 * Throttle a function
 * @param {Function} fn - Function to throttle
 * @param {number} limit - Throttle limit in milliseconds
 * @returns {Function}
 */
function throttle(fn, limit) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Calculate statistics for an array of numbers
 * @param {number[]} arr - Array of numbers
 * @returns {Object} Statistics object
 */
function calculateStats(arr) {
  if (!arr || arr.length === 0) {
    return { count: 0, sum: 0, avg: 0, min: 0, max: 0, std: 0 };
  }
  
  const count = arr.length;
  const sum = arr.reduce((a, b) => a + b, 0);
  const avg = sum / count;
  const min = Math.min(...arr);
  const max = Math.max(...arr);
  
  // Standard deviation
  const variance = arr.reduce((sq, n) => sq + Math.pow(n - avg, 2), 0) / count;
  const std = Math.sqrt(variance);
  
  return { count, sum, avg, min, max, std };
}

/**
 * Group array items by a key
 * @param {Array} arr - Array to group
 * @param {string|Function} key - Key to group by
 * @returns {Object} Grouped object
 */
function groupBy(arr, key) {
  return arr.reduce((result, item) => {
    const groupKey = typeof key === 'function' ? key(item) : item[key];
    if (!result[groupKey]) {
      result[groupKey] = [];
    }
    result[groupKey].push(item);
    return result;
  }, {});
}

/**
 * Filter object by allowed keys
 * @param {Object} obj - Object to filter
 * @param {string[]} keys - Allowed keys
 * @returns {Object} Filtered object
 */
function filterObject(obj, keys) {
  return Object.keys(obj)
    .filter(key => keys.includes(key))
    .reduce((result, key) => {
      result[key] = obj[key];
      return result;
    }, {});
}

/**
 * Merge objects deeply
 * @param {...Object} objects - Objects to merge
 * @returns {Object} Merged object
 */
function deepMerge(...objects) {
  const isObject = obj => obj && typeof obj === 'object' && !Array.isArray(obj);
  
  return objects.reduce((prev, obj) => {
    Object.keys(obj).forEach(key => {
      const pVal = prev[key];
      const oVal = obj[key];
      
      if (isObject(pVal) && isObject(oVal)) {
        prev[key] = deepMerge(pVal, oVal);
      } else {
        prev[key] = oVal;
      }
    });
    
    return prev;
  }, {});
}

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} Is valid email
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Truncate string to specified length
 * @param {string} str - String to truncate
 * @param {number} length - Maximum length
 * @param {string} suffix - Suffix to add if truncated
 * @returns {string} Truncated string
 */
function truncate(str, length = 100, suffix = '...') {
  if (str.length <= length) return str;
  return str.substring(0, length - suffix.length) + suffix;
}

/**
 * Convert camelCase to snake_case
 * @param {string} str - String to convert
 * @returns {string} Converted string
 */
function camelToSnake(str) {
  return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
}

/**
 * Convert snake_case to camelCase
 * @param {string} str - String to convert
 * @returns {string} Converted string
 */
function snakeToCamel(str) {
  return str.replace(/_([a-z])/g, (match, letter) => letter.toUpperCase());
}

/**
 * Generate a random string
 * @param {number} length - Length of string
 * @param {string} chars - Characters to use
 * @returns {string} Random string
 */
function randomString(length = 10, chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789') {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Parse query parameters for filtering
 * @param {Object} query - Query object
 * @returns {Object} Parsed filters
 */
function parseFilters(query) {
  const filters = {};
  
  Object.keys(query).forEach(key => {
    if (!key.startsWith('_')) {
      filters[key] = query[key];
    }
  });
  
  return filters;
}

/**
 * Create a paginated response
 * @param {Array} data - Data array
 * @param {number} page - Page number
 * @param {number} limit - Items per page
 * @returns {Object} Paginated response
 */
function paginate(data, page = 1, limit = 20) {
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  
  return {
    data: data.slice(startIndex, endIndex),
    pagination: {
      page,
      limit,
      total: data.length,
      totalPages: Math.ceil(data.length / limit),
      hasNext: endIndex < data.length,
      hasPrev: page > 1
    }
  };
}

module.exports = {
  formatDate,
  generateId,
  deepClone,
  sleep,
  retryWithBackoff,
  debounce,
  throttle,
  calculateStats,
  groupBy,
  filterObject,
  deepMerge,
  isValidEmail,
  truncate,
  camelToSnake,
  snakeToCamel,
  randomString,
  parseFilters,
  paginate
};
