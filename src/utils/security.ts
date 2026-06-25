export const hashPin = async (pin: string) => {
  const encoder = new TextEncoder();
  const bytes = await crypto.subtle.digest('SHA-256', encoder.encode(`modern-notes:${pin}`));
  return Array.from(new Uint8Array(bytes)).map(b => b.toString(16).padStart(2, '0')).join('');
};

export const verifyPin = async (pin: string, hash?: string) => {
  if (!hash) return false;
  return (await hashPin(pin)) === hash;
};
