import { describe, it, expect } from 'vitest';
import { analyzeFeedback } from './feedback.service';

describe('Feedback Analysis Business Logic', () => {
  it('should assign high urgency scores to low-rated bugs with negative sentiment', () => {
    // 1-star bug comment: (5 - 1) * 10 = 40. Category weight: 20 (bug). Sentiment weight: 20 (negative). Total = 80.
    const result = analyzeFeedback('This is a terrible bug, database is throwing crashes every second!', 1, 'bug');
    expect(result.sentimentLabel).toBe('negative');
    expect(result.urgencyScore).toBe(80);
  });

  it('should assign low urgency scores to high-rated features with positive sentiment', () => {
    // 5-star feature comment: (5 - 5) * 10 = 0. Category weight: 10 (feature). Sentiment weight: 0 (positive). Total = 10.
    const result = analyzeFeedback('I absolutely love this product, it works perfectly and is super fast!', 5, 'feature');
    expect(result.sentimentLabel).toBe('positive');
    expect(result.urgencyScore).toBe(10);
  });

  it('should compute mid-range values for neutral comments and standard ratings', () => {
    // 3-star other comment: (5 - 3) * 10 = 20. Category weight: 0 (other). Sentiment weight: 10 (neutral). Total = 30.
    const result = analyzeFeedback('Here is some simple feedback on the layout.', 3, 'other');
    expect(result.sentimentLabel).toBe('neutral');
    expect(result.urgencyScore).toBe(30);
  });
});
