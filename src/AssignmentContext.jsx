import { createContext, useContext, useEffect, useState } from 'react';
import { demoAssignments } from './assignments.js';

const AssignmentContext = createContext(null);
const storageKey = 'studysprint.assignments.v1';

function readAssignments() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(stored)) return stored;
  } catch {
    // Sample assignments are available when browser storage is unavailable.
  }
  return demoAssignments();
}

export function AssignmentProvider({ children }) {
  const [assignments, setAssignments] = useState(readAssignments);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(assignments));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [assignments]);

  function saveAssignment(draft) {
    const normalized = { ...draft, title: draft.title.trim(), course: draft.course.trim(), notes: draft.notes.trim() };
    setAssignments((items) => draft.id
      ? items.map((item) => item.id === draft.id ? { ...item, ...normalized } : item)
      : [...items, { ...normalized, id: crypto.randomUUID() }]);
  }

  function patchAssignment(id, changes) {
    setAssignments((items) => items.map((item) => item.id === id ? { ...item, ...changes } : item));
  }

  function deleteAssignment(id) {
    setAssignments((items) => items.filter((item) => item.id !== id));
  }

  return <AssignmentContext.Provider value={{ assignments, saveAssignment, patchAssignment, deleteAssignment, storageError }}>
    {children}
  </AssignmentContext.Provider>;
}

export function useAssignments() {
  return useContext(AssignmentContext);
}
