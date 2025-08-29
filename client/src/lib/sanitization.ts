import DOMPurify from 'dompurify';
import validator from 'validator';

/**
 * Comprehensive XSS protection utilities for EduGen AI
 */

// Configure DOMPurify for safe HTML content
const purifyConfig = {
  ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'u', 'br', 'p', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
  ALLOWED_ATTR: ['class'],
  KEEP_CONTENT: true,
  RETURN_TRUSTED_TYPE: false
};

const restrictiveConfig = {
  ALLOWED_TAGS: [],
  ALLOWED_ATTR: [],
  KEEP_CONTENT: true,
  RETURN_TRUSTED_TYPE: false
};

/**
 * Sanitize HTML content for safe display - allows basic formatting
 */
export function sanitizeHtml(content: string): string {
  if (!content || typeof content !== 'string') return '';
  return DOMPurify.sanitize(content, purifyConfig);
}

/**
 * Sanitize text content - strips all HTML tags
 */
export function sanitizeText(content: string): string {
  if (!content || typeof content !== 'string') return '';
  return DOMPurify.sanitize(content, restrictiveConfig);
}

/**
 * Sanitize resource title - safe for display in titles
 */
export function sanitizeTitle(title: string): string {
  if (!title || typeof title !== 'string') return '';
  // Strip all HTML and limit length
  const cleaned = DOMPurify.sanitize(title, restrictiveConfig);
  return validator.escape(cleaned).substring(0, 200);
}

/**
 * Sanitize resource description - allows basic formatting
 */
export function sanitizeDescription(description: string): string {
  if (!description || typeof description !== 'string') return '';
  return DOMPurify.sanitize(description, purifyConfig).substring(0, 1000);
}

/**
 * Sanitize chat messages - no HTML allowed
 */
export function sanitizeChatMessage(message: string): string {
  if (!message || typeof message !== 'string') return '';
  // Remove all HTML and escape special characters
  const cleaned = DOMPurify.sanitize(message, restrictiveConfig);
  return validator.escape(cleaned).substring(0, 2000);
}

/**
 * Sanitize educational content - allows educational formatting
 */
export function sanitizeEducationalContent(content: string): string {
  if (!content || typeof content !== 'string') return '';
  
  // Extended config for educational content
  const educationalConfig = {
    ...purifyConfig,
    ALLOWED_TAGS: [...purifyConfig.ALLOWED_TAGS, 'table', 'tr', 'td', 'th', 'tbody', 'thead', 'code', 'pre', 'blockquote'],
    ALLOWED_ATTR: ['class', 'style'],
    ALLOWED_CSS_PROPERTIES: ['text-align', 'font-weight', 'font-style', 'text-decoration']
  };
  
  return DOMPurify.sanitize(content, educationalConfig);
}

/**
 * Sanitize JSON content that may contain user data
 */
export function sanitizeJsonContent(jsonString: string): string {
  if (!jsonString || typeof jsonString !== 'string') return '{}';
  
  try {
    const parsed = JSON.parse(jsonString);
    const sanitized = sanitizeObjectRecursively(parsed);
    return JSON.stringify(sanitized);
  } catch {
    // If invalid JSON, return empty object
    return '{}';
  }
}

/**
 * Recursively sanitize all string values in an object
 */
function sanitizeObjectRecursively(obj: any): any {
  if (typeof obj === 'string') {
    return sanitizeText(obj);
  } else if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObjectRecursively(item));
  } else if (obj && typeof obj === 'object') {
    const sanitized: any = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        // Sanitize key names too
        const safeKey = validator.escape(key).substring(0, 100);
        sanitized[safeKey] = sanitizeObjectRecursively(obj[key]);
      }
    }
    return sanitized;
  }
  return obj;
}

/**
 * Validate and sanitize email addresses
 */
export function sanitizeEmail(email: string): string {
  if (!email || typeof email !== 'string') return '';
  const cleaned = validator.trim(email.toLowerCase());
  return validator.isEmail(cleaned) ? cleaned : '';
}

/**
 * Sanitize search queries
 */
export function sanitizeSearchQuery(query: string): string {
  if (!query || typeof query !== 'string') return '';
  // Remove HTML, limit length, escape special chars
  const cleaned = DOMPurify.sanitize(query, restrictiveConfig);
  return validator.escape(cleaned).substring(0, 100);
}

/**
 * Safe innerHTML replacement - use this instead of dangerouslySetInnerHTML
 */
export function createSafeMarkup(content: string) {
  return { __html: sanitizeHtml(content) };
}