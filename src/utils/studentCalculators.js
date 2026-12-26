/**
 * Pure calculation engines for Everyday Student Calculators (Tool 8).
 */

export function calculatePercentage({ mode = 'percent-of', a = 0, b = 0 }) {
  const x = Number(a) || 0;
  const y = Number(b) || 0;

  if (mode === 'percent-of') {
    const result = (x / 100) * y;
    return {
      result: Math.round(result * 100) / 100,
      formula: `(${x} / 100) * ${y} = ${(Math.round(result * 100) / 100)}`,
      label: `${x}% of ${y}`,
    };
  }

  if (mode === 'marks-to-pct') {
    if (y <= 0) return { result: null, formula: 'Total marks must be > 0', label: 'Marks Percentage' };
    const result = (x / y) * 100;
    return {
      result: Math.round(result * 100) / 100,
      formula: `(${x} / ${y}) * 100 = ${(Math.round(result * 100) / 100)}%`,
      label: `${x} out of ${y}`,
    };
  }

  if (mode === 'increase-decrease') {
    // x = base value, y = percentage (+/-)
    const result = x * (1 + y / 100);
    return {
      result: Math.round(result * 100) / 100,
      formula: `${x} * (1 + ${y}/100) = ${(Math.round(result * 100) / 100)}`,
      label: `${y >= 0 ? 'Increase' : 'Decrease'} ${x} by ${Math.abs(y)}%`,
    };
  }

  // pct-change: x = old, y = new
  if (x === 0) return { result: null, formula: 'Initial value cannot be 0', label: 'Percentage Change' };
  const change = ((y - x) / Math.abs(x)) * 100;
  return {
    result: Math.round(change * 100) / 100,
    formula: `((${y} - ${x}) / |${x}|) * 100 = ${(Math.round(change * 100) / 100)}%`,
    label: `Change from ${x} to ${y}`,
  };
}

export function calculateAverageMarks(subjects = []) {
  const valid = subjects.filter(
    (s) => Number.isFinite(Number(s.obtained)) && Number.isFinite(Number(s.max)) && Number(s.max) > 0
  );
  if (valid.length === 0) {
    return { totalObtained: 0, totalMax: 0, overallPercent: 0, averageObtained: 0, highest: 0, lowest: 0 };
  }
  const totalObtained = valid.reduce((sum, s) => sum + Number(s.obtained), 0);
  const totalMax = valid.reduce((sum, s) => sum + Number(s.max), 0);
  const obtainedList = valid.map((s) => Number(s.obtained));
  return {
    totalObtained: Math.round(totalObtained * 100) / 100,
    totalMax: Math.round(totalMax * 100) / 100,
    overallPercent: Math.round((totalObtained / totalMax) * 10000) / 100,
    averageObtained: Math.round((totalObtained / valid.length) * 100) / 100,
    highest: Math.max(...obtainedList),
    lowest: Math.min(...obtainedList),
  };
}

export function calculateAttendance({ attended = 0, total = 0, targetPct = 75 }) {
  const att = Math.max(0, Number(attended) || 0);
  const tot = Math.max(0, Number(total) || 0);


  if (tot === 0) {
    return { currentPct: 0, status: 'empty', classesNeeded: 0, classesCanMiss: 0 };
  }
  const clampedAtt = Math.min(att, tot);
  const currentPct = Math.round((clampedAtt / tot) * 10000) / 100;

  const percent = Math.max(1, Math.min(99, Number(targetPct) || 75));
  if (clampedAtt * 100 >= percent * tot) {
    const canMiss = Math.max(0, Math.floor((clampedAtt * 100 - percent * tot) / percent));
    return {
      currentPct,
      status: 'safe',
      classesNeeded: 0,
      classesCanMiss: canMiss,
    };
  }

  const needed = Math.max(0, Math.ceil((percent * tot - clampedAtt * 100) / (100 - percent)));
  return {
    currentPct,
    status: 'short',
    classesNeeded: needed,
    classesCanMiss: 0,
  };
}

export function calculateSemesterGpa(courses = [], scale = 10) {
  const valid = courses.filter(
    (c) => Number(c.credits) > 0 && Number.isFinite(Number(c.gradePoint)) && Number(c.gradePoint) >= 0
  );
  if (valid.length === 0) {
    return { gpa: 0, totalCredits: 0, weightedSum: 0, scale };
  }
  const totalCredits = valid.reduce((s, c) => s + Number(c.credits), 0);
  const weightedSum = valid.reduce(
    (s, c) => s + Number(c.credits) * Math.min(scale, Number(c.gradePoint)),
    0
  );
  return {
    gpa: Math.round((weightedSum / totalCredits) * 100) / 100,
    totalCredits: Math.round(totalCredits * 10) / 10,
    weightedSum: Math.round(weightedSum * 100) / 100,
    scale,
  };
}

export function calculateDateDifference(startIso, endIso, includeEndDay = false) {
  if (!startIso || !endIso) return null;
  const d1 = new Date(startIso + 'T00:00:00Z');
  const d2 = new Date(endIso + 'T00:00:00Z');
  if (!Number.isFinite(+d1) || !Number.isFinite(+d2) ||
      d1.toISOString().slice(0,10) !== startIso || d2.toISOString().slice(0,10) !== endIso) return null;

  const start = d1 <= d2 ? d1 : d2;
  const end = new Date(Math.max(+d1, +d2) + (includeEndDay ? 86400000 : 0));
  const totalDays = (end - start) / 86400000;
  // Count complete calendar months, clamping the anniversary to month end.
  function anniversary(count) {
    const date = new Date(start);
    date.setUTCMonth(start.getUTCMonth() + count + 1, 0);
    date.setUTCDate(Math.min(start.getUTCDate(), date.getUTCDate()));
    return date;
  }
  let count = 12 * (end.getUTCFullYear() - start.getUTCFullYear()) + end.getUTCMonth() - start.getUTCMonth();
  if (anniversary(count) > end) count--;
  const years = Math.floor(count / 12);
  const months = count % 12;
  const days = (end - anniversary(count)) / 86400000;

  return {
    years,
    months,
    days,
    totalDays,
    weeks: Math.floor(totalDays / 7),
    remainderDays: totalDays % 7,
  };
}

export function calculateExamCountdown(examDateIso, todayIso = null) {
  if (!examDateIso) return null;
  const today = todayIso
    ? new Date(`${todayIso}T00:00:00`)
    : new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00');
  const target = new Date(`${examDateIso}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;

  const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return {
    daysLeft: diffDays,
    weeksLeft: Math.max(0, Math.floor(diffDays / 7)),
    isPast: diffDays < 0,
    isToday: diffDays === 0,
  };
}
