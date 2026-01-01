// utils/fuzzyRisk.js
export function fuzzyRisk(phishRatio, falseSafeMarks = 0) {
    const membership = {
      low: Math.max(0, 1 - phishRatio * 1.5),
      medium: Math.max(0, 1 - Math.abs(phishRatio - 0.33) * 2),
      high: Math.max(0, phishRatio * 2 - 0.3)
    };
  
    const safeBias = Math.min(falseSafeMarks / 10, 1) * 10;
  
    const weighted = membership.low * 40 + membership.medium * 40 + membership.high * 30 +
      safeBias;
  
    return Math.min(100, Math.max(50, Math.round(weighted)));
  }
  