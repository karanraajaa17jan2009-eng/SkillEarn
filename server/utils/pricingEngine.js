const multipliers = { fast: 1.5, standard: 1.2, flexible: 1 };

export function calculateSuggestedPrice({ baseMin, baseMax, urgencyLevel = 'standard', deadline }) {
  const hoursRemaining = deadline ? (new Date(deadline).getTime() - Date.now()) / 36e5 : Infinity;
  const deadlineMultiplier = hoursRemaining < 24 ? 1.5 : hoursRemaining <= 72 ? 1.2 : 1;
  const multiplier = Math.max(multipliers[urgencyLevel] || 1, deadlineMultiplier);
  return { multiplier, min: Math.round(baseMin * multiplier), max: Math.round(baseMax * multiplier) };
}
