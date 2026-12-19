import '@fontsource-variable/dm-sans/wght.css';
import './styles.css';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CalendarDays, ClipboardList, GraduationCap, LayoutDashboard, Plus, Sparkles } from 'lucide-react';
import { AssignmentProvider, useAssignments } from './AssignmentContext.jsx';
import { AssignmentEditor } from './AssignmentEditor.jsx';
import { AssignmentsPage } from './Assignments.jsx';
import { Dashboard } from './Dashboard.jsx';
import { StudyPlanPage } from './StudyPlan.jsx';
import { dateOffset, displayDate } from './assignments.js';

const navigation = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/assignments', label: 'Assignments', icon: ClipboardList },
  { href: '/plan', label: 'Study plan', icon: Sparkles },
];

function Sidebar() {
  return <aside className="sidebar">
    <NavLink className="brand" to="/" aria-label="StudySprint home"><span className="brand-icon"><GraduationCap size={26} /></span><span><strong>StudySprint</strong><small>Student planner</small></span></NavLink>
    <nav aria-label="Main navigation" className="nav-list">
      {navigation.map(({ href, label, icon: Icon }) => <NavLink key={href} end to={href}><Icon size={19} /><span>{label}</span></NavLink>)}
    </nav>
    <div className="sidebar-end"><span className="profile-icon"><ClipboardList size={19} /></span><div><strong>My planner</strong><small>Saved on this device</small></div></div>
  </aside>;
}

function App() {
  const { pathname } = useLocation();
  const { storageError } = useAssignments();
  const [editor, setEditor] = useState(null);
  const onCreate = () => setEditor({});
  const onEdit = (assignment) => setEditor({ assignment });
  const page = navigation.find((item) => item.href === pathname)?.label || 'Dashboard';

  return <div className="app-shell">
    <a href="#content" className="skip-link">Skip to content</a>
    <Sidebar />
    <div className="app-body">
      <header className="topbar">
        <span className="breadcrumb">Planner <span>/</span> <strong>{page}</strong></span>
        <div className="flex items-center gap-4">
          <span className="top-date"><CalendarDays size={17} />{displayDate(dateOffset())}</span>
          <button className="button primary" type="button" onClick={onCreate}><Plus size={18} /> New assignment</button>
        </div>
      </header>
      <main className="content" id="content" tabIndex={-1}>
        {storageError && <p role="alert" className="error mb-3">Browser storage is unavailable. Keep this tab open to retain your changes.</p>}
        <Routes>
          <Route path="/" element={<Dashboard onEdit={onEdit} onCreate={onCreate} />} />
          <Route path="/assignments" element={<AssignmentsPage onEdit={onEdit} />} />
          <Route path="/plan" element={<StudyPlanPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
    {editor && <AssignmentEditor assignment={editor.assignment} onClose={() => setEditor(null)} />}
  </div>;
}

createRoot(document.getElementById('root')).render(<BrowserRouter><AssignmentProvider><App /></AssignmentProvider></BrowserRouter>);
