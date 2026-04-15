import React, { useState } from 'react';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { PriorityBadge } from '../components/ui/Badge';
import { tasksAPI } from '../services/api';
import { format, isAfter, parseISO } from 'date-fns';
import { Avatar } from '../components/layout/Navbar';
import toast from 'react-hot-toast';
import styles from './TaskModal.module.css';

const PRIORITIES = ['low', 'medium', 'high', 'critical'];

const TaskModal = ({ task, board, isOpen, onClose, onUpdated, onDeleted }) => {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const startEdit = () => {
    setForm({
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
    });
    setEditing(true);
  };

  const handleSave = async () => {
    if (!form.title?.trim()) { toast.error('Title is required'); return; }
    setSaving(true);
    try {
      const { data } = await tasksAPI.update(task._id, {
        ...form,
        dueDate: form.dueDate || null,
      });
      onUpdated(data.task);
      setEditing(false);
      toast.success('Task updated');
    } catch { toast.error('Failed to update task'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this task?')) return;
    setDeleting(true);
    try {
      await tasksAPI.delete(task._id);
      onDeleted(task._id);
      onClose();
      toast.success('Task deleted');
    } catch { toast.error('Failed to delete task'); }
    finally { setDeleting(false); }
  };

  const handleToggleChecklist = async (itemId) => {
    try {
      const { data } = await tasksAPI.toggleChecklist(task._id, itemId);
      onUpdated(data.task);
    } catch { toast.error('Failed to update checklist'); }
  };

  const isOverdue = task?.dueDate && isAfter(new Date(), parseISO(task.dueDate));
  const completed = task?.checklist?.filter(i => i.completed).length || 0;
  const total = task?.checklist?.length || 0;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Task Details" size="lg">
      {!editing ? (
        <div className={styles.view}>
          <div className={styles.topRow}>
            <div className={styles.badges}>
              <PriorityBadge priority={task.priority} />
              <span className={styles.statusBadge}>{task.status}</span>
            </div>
            <div className={styles.topActions}>
              <Button variant="ghost" size="sm" onClick={startEdit}>Edit</Button>
              <Button variant="danger" size="sm" loading={deleting} onClick={handleDelete}>Delete</Button>
            </div>
          </div>

          <h2 className={styles.taskTitle}>{task.title}</h2>
          {task.description && <p className={styles.desc}>{task.description}</p>}

          <div className={styles.meta}>
            {task.dueDate && (
              <div className={`${styles.dueDate} ${isOverdue ? styles.overdue : ''}`}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
                {isOverdue ? 'Overdue: ' : 'Due: '}
                {format(parseISO(task.dueDate), 'MMM d, yyyy')}
              </div>
            )}
            {task.assignees?.length > 0 && (
              <div className={styles.assignees}>
                <span className={styles.metaLabel}>Assignees:</span>
                {task.assignees.map((a) => (
                  <span key={a._id} className={styles.assignee}>
                    <Avatar name={a.name} size={22} />
                    <span>{a.name}</span>
                  </span>
                ))}
              </div>
            )}
            {task.labels?.length > 0 && (
              <div className={styles.labels}>
                <span className={styles.metaLabel}>Labels:</span>
                {task.labels.map((l) => <span key={l} className={styles.label}>{l}</span>)}
              </div>
            )}
            <div className={styles.metaRow}>
              <span className={styles.metaLabel}>Created by:</span>
              <span>{task.createdBy?.name}</span>
            </div>
            <div className={styles.metaRow}>
              <span className={styles.metaLabel}>Created:</span>
              <span>{format(new Date(task.createdAt), 'MMM d, yyyy')}</span>
            </div>
          </div>

          {total > 0 && (
            <div className={styles.checklist}>
              <div className={styles.checklistHeader}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
                </svg>
                Checklist ({completed}/{total})
              </div>
              <div className={styles.progressBar}>
                <div className={styles.progressFill} style={{ width: `${total ? (completed / total) * 100 : 0}%` }} />
              </div>
              {task.checklist.map((item) => (
                <label key={item._id} className={styles.checkItem}>
                  <input type="checkbox" checked={item.completed} onChange={() => handleToggleChecklist(item._id)} />
                  <span className={item.completed ? styles.strikethrough : ''}>{item.text}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className={styles.editForm}>
          <Input label="Title *" value={form.title} onChange={(e) => setForm(f => ({...f, title: e.target.value}))} autoFocus />
          <Input label="Description" as="textarea" rows={3} value={form.description} onChange={(e) => setForm(f => ({...f, description: e.target.value}))} />
          <div className={styles.row2}>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Status</label>
              <select className={styles.select} value={form.status} onChange={(e) => setForm(f => ({...f, status: e.target.value}))}>
                {(board?.columns || ['To Do','In Progress','In Review','Done']).map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Priority</label>
              <select className={styles.select} value={form.priority} onChange={(e) => setForm(f => ({...f, priority: e.target.value}))}>
                {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
              </select>
            </div>
          </div>
          <Input label="Due Date" type="date" value={form.dueDate} onChange={(e) => setForm(f => ({...f, dueDate: e.target.value}))} />
          <div className={styles.editActions}>
            <Button variant="secondary" onClick={() => setEditing(false)} type="button">Cancel</Button>
            <Button loading={saving} onClick={handleSave}>Save Changes</Button>
          </div>
        </div>
      )}
    </Modal>
  );
};

export default TaskModal;
