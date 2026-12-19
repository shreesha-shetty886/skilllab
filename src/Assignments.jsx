import { useState } from 'react';
import { ArrowUpRight, BookOpen, CalendarDays, Check, ClipboardList, CodeXml, FlaskConical, Pencil, Search, Sigma, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAssignments } from './AssignmentContext.jsx';
import { dateOffset, displayDate, filterAssignments, statuses } from './assignments.js';

const courseStyles = {
  'Design Studio': [BookOpen, 'lavender'],
  Mathematics: [Sigma, 'peach'],
  Biology: [FlaskConical, 'mint'],
  'World Literature': [BookOpen, 'blue'],
  'Web Development': [CodeXml, 'blue'],
};

export function AssignmentList({ items, onEdit }) {
  const { patchAssignment } = useAssignments();
  if (!items.length) return <div className="empty"><ClipboardList size={28} /><p>No assignments found.</p></div>;

  return <ul className="assignment-list">
    {items.map((item) => {
      const { id, title, course, due, priority, status } = item;
      const [Icon, tone] = courseStyles[course] || [ClipboardList, 'lavender'];
      const done = status === 'Done';
      const today = dateOffset();
      const dateLabel = due === today ? 'Today' : displayDate(due);
      return <li key={id} className="assignment-row">
        <span className={`course-icon ${tone}`}><Icon size={19} /></span>
        <button type="button" className="assignment-name" title={`Edit ${title}`} onClick={() => onEdit(item)}>
          <strong>{title}</strong><span>{course}</span>
        </button>
        <span className={`due-label ${!done && due <= today ? 'urgent' : ''}`}><CalendarDays size={15} />{dateLabel}</span>
        <span className={`priority ${priority.toLowerCase()}`}>{priority}</span>
        <div className="row-actions">
          <Link className="icon-button" to={`/plan?assignment=${encodeURIComponent(id)}`} aria-label={`Study plan for ${title}`} title="Open study plan"><Sparkles size={17} /></Link>
          <button type="button" className={`icon-button completion ${done ? 'complete' : ''}`} title={done ? 'Reopen assignment' : 'Mark done'} aria-label={`${done ? 'Reopen' : 'Complete'} ${title}`} aria-pressed={done} onClick={() => patchAssignment(id, { status: done ? 'To do' : 'Done' })}><Check size={15} /></button>
          <button type="button" className="icon-button row-edit" aria-label={`Edit ${title}`} title="Edit assignment" onClick={() => onEdit(item)}><Pencil size={15} /></button>
        </div>
      </li>;
    })}
  </ul>;
}

export function AssignmentsPage({ onEdit }) {
  const { assignments } = useAssignments();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const results = filterAssignments(assignments, search, filter);
  return <>
    <header className="page-heading"><h1>Assignments</h1><p>Organize coursework and keep track of what’s due.</p></header>
    <section className="panel" aria-label="Assignment manager">
      <div className="panel-heading list-filters">
        <label className="search-box"><Search size={18} /><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search assignments" placeholder="Search assignments or courses" /></label>
        <select className="filter" value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter assignments by status">
          <option value="All">All statuses</option>{statuses.map((status) => <option key={status}>{status}</option>)}
        </select>
      </div>
      <AssignmentList items={results} onEdit={onEdit} />
    </section>
  </>;
}

export function UpcomingAssignments({ onEdit }) {
  const { assignments } = useAssignments();
  const upcoming = filterAssignments(assignments, '', 'Open').slice(0, 4);
  return <section className="panel" aria-label="Upcoming deadlines">
    <div className="panel-heading">
      <div><h2>Upcoming deadlines</h2><p>Open assignments ordered by due date.</p></div>
      <Link className="text-link" to="/assignments">View all <ArrowUpRight size={15} /></Link>
    </div>
    <AssignmentList items={upcoming} onEdit={onEdit} />
  </section>;
}
