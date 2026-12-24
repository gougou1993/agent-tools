export type TextStats = {
  chars: number;
  words: number;
  lines: number;
};

export function helloText(name?: string): string {
  return `Hello, ${name ?? 'world'}!`;
}

export function textStats(text: string): TextStats {
  const trimmed = text.trim();
  const words = trimmed === '' ? 0 : trimmed.split(/\s+/).length;
  const lines = text === '' ? 0 : text.replace(/\n$/, '').split('\n').length;
  return { chars: text.length, words, lines };
}
