import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Clock3, ListChecks, LoaderCircle, Save, Sparkles } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAssignments } from './AssignmentContext.jsx';
import { displayDate, samplePlan } from './assignments.js';

function guidedPlan(assignment, minutes) {
  const first = Math.round(minutes / 4);
  const last = Math.round(minutes / 5);
  return { source: 'Guided checklist', steps: [
    { title: 'Read the assignment brief and list the deliverables', minutes: first },
    { title: `Work on the main deliverable for ${assignment.title}`, minutes: minutes - first - last },
    { title: 'Compare your work against the brief and note the next action', minutes: last },
  ] };
}

function PlanBuilder({ assignment }) {
  const { patchAssignment } = useAssignments();
  const [minutes, setMinutes] = useState(assignment.plan?.steps.reduce((total, step) => total + step.minutes, 0) ?? 90);
  const [draft, setDraft] = useState(null);
  const [configured, setConfigured] = useState(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const controller = useRef(null);
  const plan = draft || assignment.plan;
  const steps = plan?.steps || samplePlan;

  useEffect(() => {
    const status = new AbortController();
    fetch('/api/plan/status', { signal: status.signal }).then((response) => {
      if (!response.ok) throw new Error();
      return response.json();
    }).then((data) => setConfigured(data.configured)).catch(() => {});
    return () => { status.abort(); controller.current?.abort(); };
  }, []);

  async function generate(event) {
    event.preventDefault();
    if (pending) return;
    setError('');
    setSaved(false);
    setPending(true);
    controller.current = new AbortController();
    try {
      const response = await fetch('/api/plan', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.current.signal,
        body: JSON.stringify({ assignment, minutes }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not create the study plan.');
      setDraft(data);
      setConfigured(true);
    } catch (issue) {
      if (issue.name !== 'AbortError') setError(issue.message === 'Failed to fetch' ? 'The study plan service could not be reached. Try again.' : issue.message);
    } finally {
      setPending(false);
    }
  }

  function toggleStep(index) {
    const updated = { ...plan, steps: steps.map((step, position) => position === index ? { ...step, done: !step.done } : step) };
    if (draft) setDraft(updated);
    else patchAssignment(assignment.id, { plan: updated });
  }

  return <div className="plan-grid">
    <section className="panel form-panel" aria-label="Plan settings">
      <div className="flex items-center gap-3"><span className="stat-icon lavender"><Sparkles size={21} /></span><div><h2>Plan settings</h2><p>Choose how much time you have.</p></div></div>
      <div className="assignment-summary mt-5">
        <BookOpen size={19} className="accent" /><div><strong>{assignment.title}</strong><p>{assignment.course} · Due {displayDate(assignment.due)}</p>{assignment.notes && <p className="mt-2 break-words">{assignment.notes}</p>}</div>
      </div>
      <form onSubmit={generate} className="mt-5 grid gap-4">
        <label>Study time in minutes<input type="number" required min="30" max="240" step="1" value={minutes} onChange={(event) => setMinutes(event.target.value === '' ? '' : Number(event.target.value))} /></label>
        <p className="muted text-sm">Gemini uses the assignment details to suggest 2–5 timed steps.</p>
        <button disabled={pending} type="submit" className="button primary justify-center">{pending ? <LoaderCircle size={18} className="animate-spin" /> : <Sparkles size={18} />}{pending ? 'Building your plan…' : 'Generate with Gemini'}</button>
        {error && <p role="alert" className="error">{error}</p>}
        {configured === false && <p className="muted text-sm">Gemini is awaiting server setup. You can still build a guided checklist.</p>}
        <button disabled={pending} type="button" className="button secondary justify-center" onClick={() => {
          if (!Number.isInteger(minutes) || minutes < 30 || minutes > 240) { setError('Enter a duration from 30 to 240 minutes.'); return; }
          setDraft(guidedPlan(assignment, minutes)); setError(''); setSaved(false);
        }}><ListChecks size={18} /> Use guided checklist</button>
      </form>
    </section>

    <section className="panel plan-result" aria-label="Study checklist" aria-busy={pending}>
      <div className="panel-heading">
        <div><h2>{plan ? 'Study checklist' : 'Example checklist'}</h2><p>{plan ? `${plan.source} · ${steps.reduce((total, step) => total + step.minutes, 0)} minutes` : 'A 90-minute plan for a research report.'}</p></div>
        <span className="stat-icon lavender"><ListChecks size={20} /></span>
      </div>
      <ol className="steps">
        {steps.map(({ title, minutes: duration, done }, index) => <li key={index}>
          {plan ? <input type="checkbox" checked={Boolean(done)} onChange={() => toggleStep(index)} aria-label={title} /> : <span className="step-index">{index + 1}</span>}
          <span className={done ? 'step-done' : ''}>{title}</span><small><Clock3 size={15} />{duration} min</small>
        </li>)}
      </ol>
      {plan && <div className="plan-footer">
        {draft ? <button type="button" className="button primary" onClick={() => { patchAssignment(assignment.id, { plan: draft }); setDraft(null); setSaved(true); }}><Save size={17} /> Save to assignment</button> : <p role="status">{saved ? 'Plan saved to this assignment.' : 'Saved to this assignment.'}</p>}
      </div>}
    </section>
  </div>;
}

export function StudyPlanPage() {
  const { assignments } = useAssignments();
  const [params, setParams] = useSearchParams();
  const active = assignments.find((item) => item.id === params.get('assignment')) || assignments.find((item) => item.status !== 'Done') || assignments[0];

  return <>
    <header className="page-heading"><h1>Study plan</h1><p>Break an assignment into a checklist you can work through.</p></header>
    {active ? <>
      <label className="plan-picker">Assignment<select value={active.id} onChange={(event) => setParams({ assignment: event.target.value })}>
        {assignments.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
      </select></label>
      <PlanBuilder key={active.id} assignment={active} />
    </> : <div className="panel empty"><BookOpen size={28} /><p>Add an assignment to make a study plan.</p><Link className="text-link" to="/assignments">Open assignments <ArrowRight size={16} /></Link></div>}
  </>;
}
