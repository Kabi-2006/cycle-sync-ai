export type CyclePhase = 'menstrual' | 'follicular' | 'ovulation' | 'luteal';

export interface CycleInfo {
  phase: CyclePhase;
  cycleDay: number;
  daysUntilNextPhase: number;
  nextPhase: CyclePhase;
  energyLevel: number;
  focusLevel: number;
  recommendedWorkload: 'low' | 'medium' | 'high';
}

export const PHASE_INFO = {
  menstrual: {
    name: 'Menstrual',
    description: 'Rest & reflect phase',
    color: 'phase-menstrual',
    emoji: '🌙',
    energyRange: [3, 5],
    focusRange: [4, 6],
    recommendations: ['Light tasks', 'Planning', 'Reflection', 'Rest'],
    avoid: ['Heavy workload', 'Major deadlines', 'High-stress meetings'],
  },
  follicular: {
    name: 'Follicular',
    description: 'Rising energy phase',
    color: 'phase-follicular',
    emoji: '🌱',
    energyRange: [6, 8],
    focusRange: [7, 9],
    recommendations: ['Learning new skills', 'Brainstorming', 'Starting projects', 'Creative work'],
    avoid: ['Routine tasks only', 'Avoiding challenges'],
  },
  ovulation: {
    name: 'Ovulation',
    description: 'Peak performance phase',
    color: 'phase-ovulation',
    emoji: '☀️',
    energyRange: [8, 10],
    focusRange: [8, 10],
    recommendations: ['Meetings', 'Presentations', 'Collaboration', 'Networking'],
    avoid: ['Solo isolation', 'Missing social opportunities'],
  },
  luteal: {
    name: 'Luteal',
    description: 'Detail-oriented phase',
    color: 'phase-luteal',
    emoji: '🍂',
    energyRange: [4, 7],
    focusRange: [6, 8],
    recommendations: ['Execution', 'Reviews', 'Completing tasks', 'Detail work'],
    avoid: ['Overloading schedule', 'Starting new projects late phase'],
  },
};

export function calculateCycleDay(lastPeriodStart: Date, cycleLength: number = 28): number {
  const today = new Date();
  const diffTime = today.getTime() - lastPeriodStart.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return (diffDays % cycleLength) + 1;
}

export function determinePhase(cycleDay: number, cycleLength: number = 28): CyclePhase {
  const ovulationDay = cycleLength - 14;
  
  if (cycleDay <= 5) return 'menstrual';
  if (cycleDay < ovulationDay - 1) return 'follicular';
  if (cycleDay <= ovulationDay + 1) return 'ovulation';
  return 'luteal';
}

export function getCycleInfo(lastPeriodStart: Date, cycleLength: number = 28): CycleInfo {
  const cycleDay = calculateCycleDay(lastPeriodStart, cycleLength);
  const phase = determinePhase(cycleDay, cycleLength);
  const phaseInfo = PHASE_INFO[phase];
  
  // Calculate days until next phase
  const ovulationDay = cycleLength - 14;
  let daysUntilNextPhase: number;
  let nextPhase: CyclePhase;
  
  switch (phase) {
    case 'menstrual':
      daysUntilNextPhase = 6 - cycleDay;
      nextPhase = 'follicular';
      break;
    case 'follicular':
      daysUntilNextPhase = ovulationDay - 1 - cycleDay;
      nextPhase = 'ovulation';
      break;
    case 'ovulation':
      daysUntilNextPhase = ovulationDay + 2 - cycleDay;
      nextPhase = 'luteal';
      break;
    default:
      daysUntilNextPhase = cycleLength - cycleDay + 1;
      nextPhase = 'menstrual';
  }
  
  // Calculate energy and focus based on phase
  const [minEnergy, maxEnergy] = phaseInfo.energyRange;
  const [minFocus, maxFocus] = phaseInfo.focusRange;
  const energyLevel = Math.round((minEnergy + maxEnergy) / 2);
  const focusLevel = Math.round((minFocus + maxFocus) / 2);
  
  // Determine workload recommendation
  let recommendedWorkload: 'low' | 'medium' | 'high';
  if (energyLevel >= 7) recommendedWorkload = 'high';
  else if (energyLevel >= 5) recommendedWorkload = 'medium';
  else recommendedWorkload = 'low';
  
  return {
    phase,
    cycleDay,
    daysUntilNextPhase: Math.max(0, daysUntilNextPhase),
    nextPhase,
    energyLevel,
    focusLevel,
    recommendedWorkload,
  };
}

export function getReadinessScore(
  energyLevel: number,
  focusLevel: number,
  sleepHours?: number,
  stressLevel?: number
): number {
  let score = ((energyLevel + focusLevel) / 20) * 100;
  
  if (sleepHours !== undefined) {
    const sleepFactor = Math.min(sleepHours / 8, 1);
    score = score * 0.7 + sleepFactor * 30;
  }
  
  if (stressLevel !== undefined) {
    const stressFactor = 1 - (stressLevel / 10);
    score = score * 0.8 + stressFactor * 20;
  }
  
  return Math.round(Math.min(100, Math.max(0, score)));
}
