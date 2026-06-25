export const stripHtml = (html = '') => {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent || '';
};

export const wordCount = (htmlOrText = '') => {
  const text = htmlOrText.includes('<') ? stripHtml(htmlOrText) : htmlOrText;
  const words = text.trim().match(/\b[\p{L}\p{N}'-]+\b/gu);
  return words ? words.length : 0;
};

export const charCount = (htmlOrText = '') => {
  const text = htmlOrText.includes('<') ? stripHtml(htmlOrText) : htmlOrText;
  return [...text].length;
};

export const readingTime = (htmlOrText = '') => Math.max(1, Math.ceil(wordCount(htmlOrText) / 225));

export const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const highlightText = (text: string, query: string) => {
  if (!query.trim()) return text;
  return text.replace(new RegExp(`(${escapeRegExp(query.trim())})`, 'ig'), '<mark>$1</mark>');
};
