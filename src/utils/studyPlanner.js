/**
 * Pure deterministic Study Timetable Generator + .ics Calendar Exporter (Tool 9).
 */

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function addDaysIso(isoDate, offsetDays) {
  const d = new Date(`${isoDate}T00:00:00`);
  d.setDate(d.getDate() + offsetDays);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function generateStudyTimetable({
  startDate,
  examDate,
  dailyHours = 4,
  restDays = [0], // 0 = Sunday
  revisionDays = 5,
  subjects = [],
}) {
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${examDate}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    throw new Error('Exam date must be after the start date.');
  }

  const cleanSubjects = subjects
    .filter((s) => String(s.name || '').trim())
    .map((s) => ({
      name: String(s.name).trim(),
      weight: Math.max(1, (Number(s.priority) || 2) + (Number(s.difficulty) || 2)),
    }));

  if (cleanSubjects.length === 0) {
    throw new Error('Please add at least one subject.');
  }

  const totalDays = Math.round((end.getTime() - start.getTime()) / 86400000);
  if (totalDays > 365) throw new Error('Choose a study period of up to 365 days.');
  const revDays = Math.max(0, Math.min(Math.floor(totalDays * 0.5), Number(revisionDays) || 0));
  const revStartIdx = totalDays - revDays;

  // Build weighted rotation pool
  const pool = [];
  for (const subj of cleanSubjects) {
    for (let w = 0; w < subj.weight; w += 1) {
      pool.push(subj.name);
    }
  }

  const hrsPerDay = Number(dailyHours);
  if (!Number.isFinite(hrsPerDay) || hrsPerDay < 1 || hrsPerDay > 16) throw new Error("Enter 1 to 16 study hours per day.");
  const slotsPerDay = hrsPerDay >= 4 ? 2 : 1;
  const slotHours = Math.round((hrsPerDay / slotsPerDay) * 10) / 10;

  let poolCursor = 0;
  const days = [];
  const subjectHoursMap = Object.fromEntries(cleanSubjects.map((s) => [s.name, 0]));

  for (let i = 0; i < totalDays; i += 1) {
    const dateIso = addDaysIso(startDate, i);
    const weekday = new Date(`${dateIso}T00:00:00`).getDay();
    const isRest = restDays.includes(weekday) && i < revStartIdx;
    const isRevision = i >= revStartIdx;

    if (isRest) {
      days.push({
        dayIndex: i + 1,
        date: dateIso,
        weekdayName: DAY_NAMES[weekday],
        type: 'rest',
        tasks: [
          {
            id: `${dateIso}-rest`,
            subject: 'Rest & Light Catch-Up',
            mode: 'Rest Day',
            hours: 0,
          },
        ],
      });
      continue;
    }

    const tasks = [];
    for (let s = 0; s < slotsPerDay; s += 1) {
      const subjectName = pool[poolCursor % pool.length];
      poolCursor += 1;
      subjectHoursMap[subjectName] = Math.round((subjectHoursMap[subjectName] + slotHours) * 10) / 10;
      tasks.push({
        id: `${dateIso}-slot-${s}`,
        subject: subjectName,
        mode: isRevision ? 'Revision & Mock Practice' : 'Concept Study & Notes',
        hours: slotHours,
      });
    }

    days.push({
      dayIndex: i + 1,
      date: dateIso,
      weekdayName: DAY_NAMES[weekday],
      type: isRevision ? 'revision' : 'study',
      tasks,
    });
  }

  return {
    totalDays,
    studyDays: days.filter((d) => d.type === 'study').length,
    revisionDays: days.filter((d) => d.type === 'revision').length,
    restDaysCount: days.filter((d) => d.type === 'rest').length,
    subjectHours: subjectHoursMap,
    days,
  };
}

/**
 * Export generated timetable as a valid .ics iCalendar file.
 */
export function exportTimetableIcs(plan, titlePrefix = 'Formzilo Study') {
  const escape = text => String(text).replace(/([\\;,])/g, '\\$1').replace(/\r\n?|\n/g, '\\n');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Formzilo//Study Timetable//EN',
  ];

  for (const day of plan.days || []) {
    if (day.type === 'rest') continue;
    const ymd = day.date.replace(/-/g, '');
    const summary = day.tasks.map((t) => `${t.subject} (${t.hours}h)`).join(' + ');
    const desc = day.tasks.map((t) => `${escape(t.subject)}: ${t.mode} - ${t.hours} hrs`).join('\\n');

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${ymd}-${day.dayIndex}@formzilo.local`);
    lines.push(`DTSTART;VALUE=DATE:${ymd}`);
    lines.push(`SUMMARY:${escape(titlePrefix)}: ${escape(summary)}`);
    lines.push(`DESCRIPTION:${desc}`);
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
