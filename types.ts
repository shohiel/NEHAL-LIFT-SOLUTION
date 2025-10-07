export enum View {
  HOME = 'HOME',
  INSTALLATION = 'INSTALLATION',
  MAINTENANCE = 'MAINTENANCE',
  AI_DIAGNOSTICS = 'AI_DIAGNOSTICS',
}

export interface Diagnosis {
    potentialCauses: string[];
    safetyActions: string[];
    recommendedService: string;
}