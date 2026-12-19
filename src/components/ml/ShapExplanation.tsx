'use client';

import { WhyThisPrediction } from '@/components/explain/why-this-prediction';

export interface ShapExplanationProps {
  features: Record<string, number>;
  model?: string;
  confidence?: number;
}

export function ShapExplanation(props: ShapExplanationProps) {
  return <WhyThisPrediction {...props} />;
}
