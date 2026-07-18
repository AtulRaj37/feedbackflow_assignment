declare module 'sentiment' {
  interface SentimentAnalysisResult {
    score: number;
    comparative: number;
    calculation: Array<{ [word: string]: number }>;
    tokens: string[];
    words: string[];
    positive: string[];
    negative: string[];
  }

  interface SentimentOptions {
    extras?: { [word: string]: number };
  }

  class Sentiment {
    constructor();
    analyze(phrase: string, options?: SentimentOptions): SentimentAnalysisResult;
  }

  export default Sentiment;
}
