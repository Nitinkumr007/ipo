
export interface IPODetails {
  name: string;
  segment: 'Mainboard' | 'SME';
  status: 'Open' | 'Upcoming' | 'Closed' | 'Listed';
  openDate: string;
  closeDate: string;
  listingDate?: string;
  priceBand: string;
  lotSize: string;
  issueSize: string;
  gmp?: string;
  description: string;
  subscriptionRatio?: {
    retail: string;
    qib: string;
    nii: string;
    total: string;
  };
  objective?: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface AnalysisResult {
  summary: string;
  probabilityScore: number; // 0 to 100
  verdict: 'Strong Apply' | 'Apply' | 'Neutral' | 'Avoid';
  details: {
    strengths: string[];
    risks: string[];
  };
}
