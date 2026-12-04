// 색 약속: a(와 a²)=금색, b(와 b²)=청록, c(빗변과 c²)=파랑. 탐구실 모든 그림이 이 값만 쓴다.
export const ROLE_COLORS = {
  dark: {
    a: { fill: '#b17c43', edge: '#ffce8d' },
    b: { fill: '#439f8e', edge: '#8ce9d1' },
    c: { fill: '#6285b3', edge: '#bbd3f8' },
    tri: '#ecf3e0',
    neutral: '#9fb8b4',
  },
  light: {
    a: { fill: '#b17c43', edge: '#94591b' },
    b: { fill: '#439f8e', edge: '#17725f' },
    c: { fill: '#6285b3', edge: '#3a5d93' },
    tri: '#fffbe9',
    neutral: '#6d8582',
  },
};

function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
export function contrast(x, y) {
  const [p, q] = [luminance(x), luminance(y)].sort((m, n) => n - m);
  return (p + 0.05) / (q + 0.05);
}
