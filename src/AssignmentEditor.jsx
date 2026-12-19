import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useAssignments } from './AssignmentContext.jsx';
import { dateOffset, priorities, statuses, validateAssignment } from './assignments.js';

export function AssignmentEditor({ assignment, onClose }) {
  const { saveAssignment, deleteAssignment } = useAssignments();
  const [draft, setDraft] = useState(assignment || { title: '', course: '', due: dateOffset(), priority: 'Medium', status: 'To do', notes: '' });
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const dialog = useRef(null);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  function change(event) {
    const { name, value } = event.target;
    setDraft((current) => ({ ...current, [name]: value }));
    setError('');
  }

  function submit(event) {
    event.preventDefault();
    const issue = validateAssignment(draft);
    if (issue) { setError(issue); return; }
    saveAssignment(draft);
    onClose();
  }

  return <dialog className="dialog" ref={dialog} onCancel={onClose} aria-labelledby="assignment-dialog-title">
    <div className="flex items-center justify-between gap-4">
      <h2 id="assignment-dialog-title">{assignment ? 'Edit assignment' : 'New assignment'}</h2>
      <button type="button" className="icon-button" aria-label="Close" onClick={onClose}><X size={21} /></button>
    </div>
    <form onSubmit={submit} className="mt-5 grid gap-4">
      <label>Assignment title<input autoFocus name="title" required maxLength={100} value={draft.title} onChange={change} placeholder="e.g. UX research report" /></label>
      <label>Course<input name="course" required maxLength={60} value={draft.course} onChange={change} placeholder="e.g. Design Studio" /></label>
      <div className="grid grid-cols-2 gap-3">
        <label>Due date<input name="due" type="date" required value={draft.due} onChange={change} /></label>
        <label>Priority<select name="priority" value={draft.priority} onChange={change}>{priorities.map((priority) => <option key={priority}>{priority}</option>)}</select></label>
      </div>
      <label>Status<select name="status" value={draft.status} onChange={change}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label>
      <label>Notes <span className="optional">(optional)</span><textarea name="notes" maxLength={1000} value={draft.notes} onChange={change} placeholder="Add the requirements you want your plan to cover." rows={3} /></label>
      {error && <p role="alert" className="error">{error}</p>}
      {confirmDelete && <p role="alert" className="error">Delete this assignment and its saved plan?</p>}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div>{assignment && <button type="button" className="button danger" onClick={() => {
          if (!confirmDelete) { setConfirmDelete(true); return; }
          deleteAssignment(assignment.id);
          onClose();
        }}>{confirmDelete ? 'Confirm delete' : 'Delete'}</button>}</div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="button secondary" onClick={onClose}>Cancel</button>
          <button className="button primary" type="submit">{assignment ? 'Save changes' : 'Add assignment'}</button>
        </div>
      </div>
    </form>
  </dialog>;
}
