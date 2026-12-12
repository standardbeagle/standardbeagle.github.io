// Plain text from the content JSON, with `backticks` rendered as inline code. Everything else is escaped.
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fmt = (s: string) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
export const plain = (s: string) => s.replace(/`/g, '');
