export function toDayKey(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2,"0");
  const day = String(d.getDate()).padStart(2,"0");
  return `${year}-${month}-${day}`;
}

export function addDays(date, days) {
  const d = new Date(date);
  const y = d.getFullYear(), m = d.getMonth(), day = d.getDate();
  return new Date(y, m, day + days, d.getHours(), d.getMinutes(), d.getSeconds(), d.getMilliseconds());
}

export function effectiveNow(debugSettings) {
  return debugSettings?.virtualNow ? new Date(debugSettings.virtualNow) : new Date();
}

export function applyFirstResult(schedule, isFirstTryCorrect, now = new Date()) {
  const previous = schedule || {level:0,nextReview:null,learned:false};
  if (previous.failedInCurrentCycle && isFirstTryCorrect) {
    return {level:0,nextReview:addDays(now,1).toISOString(),learned:false,failedInCurrentCycle:true};
  }
  if (!isFirstTryCorrect) {
    return {level:0,nextReview:addDays(now,1).toISOString(),learned:false,failedInCurrentCycle:true};
  }
  const nextLevel = Math.min(previous.level + 1, 3);
  if (nextLevel === 3) {
    return {level:3,nextReview:null,learned:true,failedInCurrentCycle:false};
  }
  const intervals = {1:3,2:7};
  return {level:nextLevel,nextReview:addDays(now,intervals[nextLevel]).toISOString(),learned:false,failedInCurrentCycle:false};
}

export function dueReviews(schedule, now = new Date()) {
  const today = toDayKey(now);
  return Object.entries(schedule)
    .filter(([,item]) => item && !item.learned && item.nextReview)
    .map(([conceptId,item]) => ({conceptId,...item,overdue:toDayKey(item.nextReview) < today}))
    .sort((a,b) => String(a.nextReview).localeCompare(String(b.nextReview)));
}
