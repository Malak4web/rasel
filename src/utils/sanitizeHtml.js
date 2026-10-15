import DOMPurify from 'dompurify'

// Rich text from the API is rendered with v-html, so it is sanitized again in the browser
// (defence in depth: the backend already purifies article bodies when they are saved).
const ALLOWED_TAGS = ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 'blockquote', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'a', 'img', 'table', 'thead', 'tbody', 'tr', 'th', 'td']
const ALLOWED_ATTR = ['href', 'title', 'src', 'alt', 'target', 'rel']

export const sanitizeHtml = (html) => DOMPurify.sanitize(html || '', { ALLOWED_TAGS, ALLOWED_ATTR })
