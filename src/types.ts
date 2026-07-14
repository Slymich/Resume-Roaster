export interface RoastResponse {
  score: number;
  title: string;
  overallRoast: string;
  flaws: string[];
  brutalTruth: string;
  constructiveAdvice: string[];
  alternativeTitles: string[];
}

export interface SampleResume {
  id: string;
  name: string;
  role: string;
  description: string;
  text: string;
}

export interface TailoredBullet {
  originalContext: string;
  tailoredContext: string;
  reason: string;
}

export interface TailorResponse {
  summaryOfAlignment: string;
  tailoredBullets: TailoredBullet[];
}

export interface CoverLetterResponse {
  subject: string;
  body: string;
  whyItWorksTip: string;
}
