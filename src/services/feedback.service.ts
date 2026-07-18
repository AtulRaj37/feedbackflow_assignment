import Sentiment from 'sentiment';

interface AnalysisResult {
  sentimentScore: number;
  sentimentLabel: string;
  urgencyScore: number;
}

const sentimentAnalyzer = new Sentiment();

/**
 * Parses feedback comments to generate sentiment classifications and calculated urgency indexes.
 * 
 * Urgency weighting:
 * - Low ratings (1-star) provide higher urgency than high ratings (5-star).
 * - "bug" report category adds +20 priority weight, "feature" adds +10.
 * - Negative sentiment adds +20 priority weight, positive adds 0, neutral adds +10.
 */
export function analyzeFeedback(comment: string, rating: number, category: string): AnalysisResult {
  // 1. Analyze Sentiment using lexical analysis
  const analysis = sentimentAnalyzer.analyze(comment);
  const sentimentScore = analysis.score;
  
  let sentimentLabel = 'neutral';
  if (sentimentScore > 0) {
    sentimentLabel = 'positive';
  } else if (sentimentScore < 0) {
    sentimentLabel = 'negative';
  }

  // 2. Compute Urgency Index (scaled from 0 to 100)
  const ratingPriority = (5 - rating) * 10; // 1-star = 40pts, 5-star = 0pts
  
  let categoryWeight = 0;
  if (category === 'bug') {
    categoryWeight = 20;
  } else if (category === 'feature') {
    categoryWeight = 10;
  }

  let sentimentWeight = 10; // neutral
  if (sentimentLabel === 'negative') {
    sentimentWeight = 20;
  } else if (sentimentLabel === 'positive') {
    sentimentWeight = 0;
  }

  const urgencyScore = Math.min(100, Math.max(0, ratingPriority + categoryWeight + sentimentWeight));

  return {
    sentimentScore,
    sentimentLabel,
    urgencyScore,
  };
}
