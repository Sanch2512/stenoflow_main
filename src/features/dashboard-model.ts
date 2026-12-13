export type DashboardLearnerState = 'new' | 'baseline-pending' | 'returning';

export function getDashboardLearnerState(
  profileComplete: boolean,
  hasMeaningfulActivity: boolean,
): DashboardLearnerState {
  if (hasMeaningfulActivity) return 'returning';
  return profileComplete ? 'baseline-pending' : 'new';
}
