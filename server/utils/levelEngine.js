export function calculateLevelScore({ avgRating = 0, onTimeRate = 0, completedTasksCount = 0, disputesAgainstHelper = 0 }) {
  const completedContribution = Math.min(Math.max(completedTasksCount, 0) * 2, 20);
  const disputePenalty = Math.max(disputesAgainstHelper, 0) * 20;
  return Math.max(0, Number(((avgRating * 20) + (onTimeRate * 0.3) + completedContribution - disputePenalty).toFixed(2)));
}

export function levelFromScore(levelScore) {
  if (levelScore >= 80) return 'pro';
  if (levelScore >= 50) return 'intermediate';
  return 'beginner';
}

export async function recalculateHelperLevel(helperProfile, disputesAgainstHelper = 0) {
  helperProfile.levelScore = calculateLevelScore({ ...helperProfile.toObject(), disputesAgainstHelper });
  helperProfile.level = levelFromScore(helperProfile.levelScore);
  await helperProfile.save();
  return helperProfile;
}
