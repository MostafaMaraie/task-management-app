import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Spinner from '../components/ui/Spinner';
import { PriorityBadge } from '../components/ui/Badge';
import TaskModal from './TaskModal';
import { boardsAPI, tasksAPI } from '../services/api';
import { format, isAfter, parseISO } from 'date-fns';
import { Avatar } from '../components/layout/Navbar';
import toast from 'react-hot-toast';
import styles from './BoardPage.module.css';

const PRIORITIES = ['low', 'medium', 'high', 'critical'];

// ───────────────────────────── TaskCard ──────────────────────────────
const TaskCard = ({ task, onClick }) => {
  const isOverdue = task.dueDate && isAfter(new Date(), parseISO(task.dueDate));
  const checklistTotal = task.checklist?.length || 0;
  const checklistDone = task.checklist?.filter(i => i.completed).length || 0;

  return (
    <div className={styles.taskCard} onClick={() => onClick(task)}>
      {task.labels?.length > 0 && (
        <div className={styles.labels}>
          {task.labels.slice(0, 3).map((l) => <span key={l} className={styles.label}>{l}</span>)}
        </div>
      )}
      <p className={styles.taskTitle}>{task.title}</p>
      {task.description && <p className={styles.taskDesc}>{task.description}</p>}
      <div className={styles.cardMeta}>
        <PriorityBadge priority={task.priority} />
        {task.dueDate && (
          <span className={`${styles.due} ${isOverdue ? styles.overdueText : ''}`}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            {format(parseISO(task.dueDate), 'MMM d')}
          </span>
        )}
        {checklistTotal > 0 && (
          <span className={styles.checkCount}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
            </svg>
            {checklistDone}/{checklistTotal}
          </span>
        )}
      </div>
      {task.assignees?.length > 0 && (
        <div className={styles.assignees}>
          {task.assignees.slice(0, 3).map((a) => (
            <span key={a._id} title={a.name}><Avatar name={a.name} size={20} /></span>
          ))}
          {task.assignees.length > 3 && <span className={styles.moreAssignees}>+{task.assignees.length - 3}</span>}
        </div>
      )}
    </div>
  );
};

// ──────────────────────────── KanbanColumn ───────────────────────────
const KanbanColumn = ({ column, tasks, onTaskClick, onAddTask, boardColumns }) => {
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState('medium');
  const [newDue, setNewDue] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleAdd = async () => {
    if (!newTitle.trim()) return;
    setSubmitting(true);
    try {
      await onAddTask({ title: newTitle.trim(), status: column, priority: newPriority, dueDate: newDue || undefined });
      setNewTitle(''); setNewPriority('medium'); setNewDue(''); setAdding(false);
    } finally { setSubmitting(false); }
  };

  return (
    <div className={styles.column}>
      <div className={styles.columnHeader}>
        <div className={styles.columnTitle}>
          <span>{column}</span>
          <span className={styles.count}>{tasks.length}</span>
        </div>
      </div>
      <div className={styles.taskList}>
        {tasks.map((task) => (
          <TaskCard key={task._id} task={task} onClick={onTaskClick} />
        ))}
        {adding ? (
          <div className={styles.addForm}>
            <Input
              placeholder="Task title..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAdd(); if (e.key === 'Escape') setAdding(false); }}
              autoFocus
            />
            <div className={styles.addRow}>
              <select className={styles.miniSelect} value={newPriority} onChange={(e) => setNewPriority(e.target.value)}>
                {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
              </select>
              <input type="date" className={styles.miniDate} value={newDue} onChange={(e) => setNewDue(e.target.value)} />
            </div>
            <div className={styles.addActions}>
              <Button size="sm" loading={submitting} onClick={handleAdd}>Add</Button>
              <Button size="sm" variant="ghost" onClick={() => setAdding(false)}>Cancel</Button>
            </div>
          </div>
        ) : (
          <button className={styles.addTaskBtn} onClick={() => setAdding(true)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Add task
          </button>
        )}
      </div>
    </div>
  );
};

// ─────────────────────────────── BoardPage ───────────────────────────
const BoardPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [board, setBoard] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState(null);
  const [search, setSearch] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [memberEmail, setMemberEmail] = useState('');
  const [addingMember, setAddingMember] = useState(false);

  const fetchBoard = useCallback(async () => {
    try {
      const { data } = await boardsAPI.getById(id);
      setBoard(data.board);
      setTasks(data.tasks);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load board');
      navigate('/dashboard');
    } finally { setLoading(false); }
  }, [id, navigate]);

  useEffect(() => { fetchBoard(); }, [fetchBoard]);

  const handleAddTask = async (taskData) => {
    try {
      const { data } = await tasksAPI.create({ ...taskData, boardId: id });
      setTasks((t) => [...t, data.task]);
      toast.success('Task added');
    } catch { toast.error('Failed to add task'); }
  };

  const handleTaskUpdated = (updatedTask) => {
    setTasks((t) => t.map((task) => task._id === updatedTask._id ? updatedTask : task));
    setSelectedTask(updatedTask);
  };

  const handleTaskDeleted = (taskId) => {
    setTasks((t) => t.filter((task) => task._id !== taskId));
    setSelectedTask(null);
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!memberEmail.trim()) return;
    setAddingMember(true);
    try {
      const { data } = await boardsAPI.addMember(id, { email: memberEmail.trim() });
      setBoard(data.board);
      setMemberEmail('');
      toast.success('Member added');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to add member'); }
    finally { setAddingMember(false); }
  };

  const handleRemoveMember = async (userId) => {
    try {
      await boardsAPI.removeMember(id, userId);
      setBoard((b) => ({ ...b, members: b.members.filter((m) => m.user._id !== userId) }));
      toast.success('Member removed');
    } catch { toast.error('Failed to remove member'); }
  };

  const filteredTasks = tasks.filter((t) => {
    const matchSearch = !search || t.title.toLowerCase().includes(search.toLowerCase());
    const matchPriority = !filterPriority || t.priority === filterPriority;
    return matchSearch && matchPriority;
  });

  const tasksByColumn = (col) => filteredTasks.filter((t) => t.status === col);

  if (loading) return (
    <div className={styles.page}>
      <Navbar />
      <div className={styles.center}><Spinner size="lg" /></div>
    </div>
  );

  return (
    <div className={styles.page}>
      <Navbar />
      <div className={styles.boardHeader} style={{ borderBottom: `3px solid ${board?.color || '#4f46e5'}` }}>
        <div className={styles.headerLeft}>
          <Link to="/dashboard" className={styles.backLink}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Boards
          </Link>
          <div>
            <h1 className={styles.boardTitle}>{board?.title}</h1>
            {board?.description && <p className={styles.boardSubtitle}>{board.description}</p>}
          </div>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.memberAvatars}>
            {[{ _id: board?.owner?._id, name: board?.owner?.name }, ...(board?.members?.map(m => m.user) || [])].map((u) => (
              u?._id && <span key={u._id} title={u.name}><Avatar name={u.name} size={28} /></span>
            ))}
          </div>
          <Button variant="outline" size="sm" onClick={() => setShowMemberModal(true)}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" />
              <path d="M19 8v6M22 11h-6" />
            </svg>
            Members
          </Button>
        </div>
      </div>

      <div className={styles.filters}>
        <div className={styles.searchWrap}>
          <svg className={styles.searchIcon} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
          <input
            className={styles.searchInput}
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className={styles.filterSelect} value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
          <option value="">All priorities</option>
          {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
        </select>
        {(search || filterPriority) && (
          <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setFilterPriority(''); }}>
            Clear filters
          </Button>
        )}
        <span className={styles.taskCount}>{filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''}</span>
      </div>

      <div className={styles.kanban}>
        {(board?.columns || []).map((col) => (
          <KanbanColumn
            key={col}
            column={col}
            tasks={tasksByColumn(col)}
            onTaskClick={setSelectedTask}
            onAddTask={handleAddTask}
            boardColumns={board?.columns}
          />
        ))}
      </div>

      {selectedTask && (
        <TaskModal
          task={selectedTask}
          board={board}
          isOpen={!!selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdated={handleTaskUpdated}
          onDeleted={handleTaskDeleted}
        />
      )}

      <Modal isOpen={showMemberModal} onClose={() => setShowMemberModal(false)} title="Board Members">
        <div className={styles.membersModal}>
          <form onSubmit={handleAddMember} className={styles.addMemberForm}>
            <Input
              label="Add member by email"
              type="email"
              placeholder="colleague@example.com"
              value={memberEmail}
              onChange={(e) => setMemberEmail(e.target.value)}
            />
            <Button type="submit" loading={addingMember} size="sm">Add</Button>
          </form>
          <hr className={styles.divider} />
          <div className={styles.memberList}>
            <div className={styles.memberItem}>
              <Avatar name={board?.owner?.name} size={34} />
              <div>
                <p className={styles.memberName}>{board?.owner?.name}</p>
                <p className={styles.memberEmail}>{board?.owner?.email}</p>
              </div>
              <span className={styles.roleTag}>Owner</span>
            </div>
            {board?.members?.map((m) => (
              <div key={m.user._id} className={styles.memberItem}>
                <Avatar name={m.user.name} size={34} />
                <div>
                  <p className={styles.memberName}>{m.user.name}</p>
                  <p className={styles.memberEmail}>{m.user.email}</p>
                </div>
                <span className={styles.roleTag}>{m.role}</span>
                <button className={styles.removeMember} onClick={() => handleRemoveMember(m.user._id)} title="Remove">×</button>
              </div>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default BoardPage;
