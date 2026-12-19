export const priorities = ['High', 'Medium', 'Low'];
export const statuses = ['To do', 'In progress', 'Done'];

export function dateOffset(offset = 0, from = new Date()) {
  const date = new Date(from);
  date.setDate(date.getDate() + offset);
  const part = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${part(date.getMonth() + 1)}-${part(date.getDate())}`;
}

export function displayDate(iso, options = { month: 'short', day: 'numeric' }) {
  return new Intl.DateTimeFormat('en', { timeZone: 'UTC', ...options }).format(new Date(`${iso}T00:00:00Z`));
}

export function validateAssignment(value) {
  if (typeof value?.title !== 'string' || !value.title.trim() || value.title.length > 100) return 'Enter an assignment title of up to 100 characters.';
  if (typeof value.course !== 'string' || !value.course.trim() || value.course.length > 60) return 'Enter a course name of up to 60 characters.';
  if (typeof value.due !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.due)) return 'Choose a valid due date.';
  const date = new Date(`${value.due}T00:00:00Z`);
  if (!Number.isFinite(+date) || date.toISOString().slice(0, 10) !== value.due) return 'Choose a valid due date.';
  if (!priorities.includes(value.priority) || !statuses.includes(value.status)) return 'Choose a priority and status.';
  if (typeof value.notes !== 'string' || value.notes.length > 1000) return 'Keep assignment notes to 1,000 characters or fewer.';
  return null;
}

export function filterAssignments(assignments, query, filter) {
  const term = query.trim().toLowerCase();
  return assignments.filter(({ title, course, status }) => {
    const matches = `${title} ${course}`.toLowerCase().includes(term);
    if (filter === 'Open') return matches && status !== 'Done';
    return matches && (filter === 'All' || status === filter);
  }).sort((a, b) => a.due.localeCompare(b.due));
}

export const samplePlan = [
  { title: 'Group the interview notes into three themes', minutes: 25 },
  { title: 'Pick one supporting quote per theme and draft the findings', minutes: 40 },
  { title: 'Review the brief and check your recommendations', minutes: 25 },
];

export function demoAssignments(today = new Date()) {
  const rows = [
    ['UX research report', 'Design Studio', 0, 'High', 'In progress', 'Synthesize three user interviews into themes. Include supporting quotes and two design recommendations.'],
    ['Calculus problem set', 'Mathematics', 2, 'High', 'To do', 'Solve problems 1–12 on integration by substitution and check each result.'],
    ['Cell structure lab notes', 'Biology', 4, 'Medium', 'To do', 'Label microscope sketches and compare the plant and animal cell observations.'],
    ['Reading response', 'World Literature', 6, 'Low', 'To do', 'Write a short response on the use of setting in this week’s reading.'],
    ['JavaScript practice quiz', 'Web Development', -1, 'Medium', 'Done', 'Review array methods and basic DOM events.'],
    ['Poster concept sketches', 'Design Studio', -3, 'Medium', 'Done', 'Sketch three layouts and choose a direction.'],
  ];
  return rows.map(([title, course, offset, priority, status, notes], index) => ({
    id: `sample-${index + 1}`, title, course, due: dateOffset(offset, today), priority, status, notes,
  }));
}
