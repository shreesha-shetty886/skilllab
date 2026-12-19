import { ArrowRight, BookOpen, CalendarDays, CheckCircle2, ClipboardList, Plus, Sparkles, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAssignments } from './AssignmentContext.jsx';
import { UpcomingAssignments } from './Assignments.jsx';
import { dateOffset, displayDate } from './assignments.js';

function StatCard({ icon: Icon, tone, label, value, detail }) {
  return <article className="stat-card">
    <span className={`stat-icon ${tone}`}><Icon size={21} /></span>
    <div><p>{label}</p><strong>{value}</strong><span className="stat-detail">{detail}</span></div>
  </article>;
}

export function Dashboard({ onEdit, onCreate }) {
  const { assignments } = useAssignments();
  const open = assignments.filter((item) => item.status !== 'Done');
  const week = open.filter(({ due }) => due >= dateOffset() && due <= dateOffset(6));
  const overdue = open.filter(({ due }) => due < dateOffset());
  const done = assignments.length - open.length;
  const percent = assignments.length ? Math.round(100 * done / assignments.length) : 0;
  const planAssignment = open.find((item) => item.plan) || open[0];
  const planUrl = planAssignment ? `/plan?assignment=${encodeURIComponent(planAssignment.id)}` : '/plan';

  return <>
    <header className="page-heading"><h1>Dashboard</h1><p>{displayDate(dateOffset(), { weekday: 'long', month: 'long', day: 'numeric' })}</p></header>
    <section className="hero" aria-labelledby="hero-heading">
      <div className="hero-copy">
        <h2 id="hero-heading">Make time for<br />what’s due.</h2>
        <p>See your deadlines, then turn the next assignment into a plan you can check off.</p>
        <button className="button hero-button" type="button" onClick={onCreate}><Plus size={18} /> Add assignment</button>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" />
        <div className="art-book"><BookOpen size={83} strokeWidth={1.1} /></div>
        <div className="art-symbol art-star"><Sparkles size={25} strokeWidth={1.5} /></div>
        <div className="art-symbol art-check"><CheckCircle2 size={24} strokeWidth={1.6} /></div>
        <div className="art-dot art-dot-one" /><div className="art-dot art-dot-two" /><div className="art-dot art-dot-three" />
      </div>
    </section>

    <section className="mt-5 grid gap-3 sm:grid-cols-3" aria-label="Assignment summary">
      <StatCard icon={ClipboardList} tone="lavender" label="Open assignments" value={open.length} detail={overdue.length ? `${overdue.length} overdue` : 'Still to finish'} />
      <StatCard icon={CalendarDays} tone="peach" label="Due in 7 days" value={week.length} detail="Including today" />
      <StatCard icon={CheckCircle2} tone="mint" label="Completed" value={done} detail={`${percent}% of all assignments`} />
    </section>

    <div className="dashboard-grid mt-5">
      <UpcomingAssignments onEdit={onEdit} />
      <div className="grid content-start gap-4">
        <section className="plan-teaser">
          <div className="teaser-icon"><Sparkles size={23} /></div>
          <h2>AI study plan</h2>
          <p>{planAssignment?.plan ? `Pick up where you left off on ${planAssignment.title}.` : 'Get a timed checklist tailored to your assignment and the time you have.'}</p>
          <Link className="button plan-link" to={planUrl}>{planAssignment?.plan ? 'Open saved plan' : 'Build a study plan'} <ArrowRight size={17} /></Link>
        </section>
        <section className="panel progress-card" aria-label="Completion progress">
          <div className="flex items-center gap-2"><Target size={18} className="accent" /><h2>Coursework progress</h2></div>
          <div className="mt-3 flex justify-between gap-2 text-sm"><span>{done} of {assignments.length} complete</span><strong>{percent}%</strong></div>
          <progress className="mt-2" value={percent} max="100" aria-label="Percent of assignments complete" />
        </section>
      </div>
    </div>
  </>;
}
