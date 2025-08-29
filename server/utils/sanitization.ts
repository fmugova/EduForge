import validator from 'validator';

/**
 * Server-side input sanitization and validation utilities
 */

/**
 * Sanitize and validate resource title
 */
export function sanitizeResourceTitle(title: string): string {
  if (!title || typeof title !== 'string') return '';
  
  // Trim whitespace and remove dangerous characters
  let cleaned = validator.trim(title);
  cleaned = validator.escape(cleaned);
  
  // Limit length
  cleaned = cleaned.substring(0, 200);
  
  // Ensure non-empty after sanitization
  if (cleaned.length === 0) {
    throw new Error('Resource title cannot be empty after sanitization');
  }
  
  return cleaned;
}

/**
 * Sanitize resource description
 */
export function sanitizeResourceDescription(description: string): string {
  if (!description || typeof description !== 'string') return '';
  
  let cleaned = validator.trim(description);
  cleaned = validator.escape(cleaned);
  
  return cleaned.substring(0, 1000);
}

/**
 * Sanitize educational content - preserves structure but removes dangerous content
 */
export function sanitizeEducationalContent(content: string): string {
  if (!content || typeof content !== 'string') return '';
  
  // Basic HTML entity encoding
  let cleaned = validator.escape(content);
  
  // Limit size to prevent DoS
  cleaned = cleaned.substring(0, 50000);
  
  return cleaned;
}

/**
 * Sanitize topic name
 */
export function sanitizeTopic(topic: string): string {
  if (!topic || typeof topic !== 'string') return '';
  
  let cleaned = validator.trim(topic);
  cleaned = validator.escape(cleaned);
  
  return cleaned.substring(0, 100);
}

/**
 * Sanitize subject name
 */
export function sanitizeSubject(subject: string): string {
  if (!subject || typeof subject !== 'string') return '';
  
  let cleaned = validator.trim(subject);
  // Allow only alphanumeric, spaces, and common punctuation for subjects
  cleaned = cleaned.replace(/[^a-zA-Z0-9\s&-]/g, '');
  
  return cleaned.substring(0, 50);
}

/**
 * Sanitize user input for chat messages
 */
export function sanitizeChatInput(message: string): string {
  if (!message || typeof message !== 'string') return '';
  
  let cleaned = validator.trim(message);
  cleaned = validator.escape(cleaned);
  
  // Limit message length
  cleaned = cleaned.substring(0, 2000);
  
  if (cleaned.length === 0) {
    throw new Error('Message cannot be empty after sanitization');
  }
  
  return cleaned;
}

/**
 * Validate and sanitize learning objectives array
 */
export function sanitizeLearningObjectives(objectives: string[]): string[] {
  if (!Array.isArray(objectives)) return [];
  
  return objectives
    .filter(obj => typeof obj === 'string' && obj.trim().length > 0)
    .map(obj => {
      let cleaned = validator.trim(obj);
      cleaned = validator.escape(cleaned);
      return cleaned.substring(0, 500);
    })
    .slice(0, 20); // Limit array size
}

/**
 * Sanitize metadata object
 */
export function sanitizeMetadata(metadata: any): any {
  if (!metadata || typeof metadata !== 'object') return {};
  
  const sanitized: any = {};
  const allowedKeys = [
    'generated_at', 'request_parameters', 'content_source', 
    'fallback_reason', 'ai_model', 'generation_time'
  ];
  
  for (const key of allowedKeys) {
    if (metadata[key] !== undefined) {
      if (typeof metadata[key] === 'string') {
        sanitized[key] = validator.escape(metadata[key]).substring(0, 1000);
      } else if (typeof metadata[key] === 'object') {
        sanitized[key] = sanitizeNestedObject(metadata[key]);
      } else {
        sanitized[key] = metadata[key];
      }
    }
  }
  
  return sanitized;
}

/**
 * Recursively sanitize nested objects
 */
function sanitizeNestedObject(obj: any, depth: number = 0): any {
  // Prevent infinite recursion
  if (depth > 5) return {};
  
  if (typeof obj === 'string') {
    return validator.escape(obj).substring(0, 1000);
  } else if (Array.isArray(obj)) {
    return obj.slice(0, 100).map(item => sanitizeNestedObject(item, depth + 1));
  } else if (obj && typeof obj === 'object') {
    const sanitized: any = {};
    let keyCount = 0;
    
    for (const key in obj) {
      if (keyCount >= 50) break; // Limit object size
      if (obj.hasOwnProperty(key)) {
        const safeKey = validator.escape(key).substring(0, 100);
        sanitized[safeKey] = sanitizeNestedObject(obj[key], depth + 1);
        keyCount++;
      }
    }
    return sanitized;
  }
  
  return obj;
}