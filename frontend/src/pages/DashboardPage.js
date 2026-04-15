import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Spinner from '../components/ui/Spinner';
import { boardsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import toast from 'react-hot-toast';
import styles from './DashboardPage.module.css';

const BOARD_COLORS = ['#4f46e5','#0ea5e9','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899','#14b8a6'];

const BoardCard = ({ board, onDelete, currentUserId, t }) => {
  const navigate = useNavigate();
  const isOwner = board.owner?._id === currentUserId;
  const memberCount = (board.members?.length || 0) + 1;
  return (
    <div className={styles.boardCard} onClick={() => navigate(`/board/${board._id}`)}>
      <div className={styles.boardColor} style={{ background: board.color }} />
      <div className={styles.boardInfo}>
        <h3 className={styles.boardTitle}>{board.title}</h3>
        {board.description && <p className={styles.boardDesc}>{board.description}</p>}
        <div className={styles.boardMeta}>
          <span className={styles.memberCount}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
            </svg>
            {memberCount} {memberCount !== 1 ? t('members') : t('member')}
          </span>
          {isOwner && <span className={styles.ownerTag}>{t('owner')}</span>}
        </div>
      </div>
      {isOwner && (
        <button
          className={styles.deleteBtn}
          onClick={(e) => { e.stopPropagation(); onDelete(board._id, board.title); }}
          title={t('delete') || 'Delete board'}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" />
            <path d="M10 11v6M14 11v6M9 6V4h6v2" />
          </svg>
        </button>
      )}
    </div>
  );
};

const DashboardPage = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', color: BOARD_COLORS[0] });
  const [errors, setErrors] = useState({});

  const fetchBoards = useCallback(async () => {
    try {
      const { data } = await boardsAPI.getAll();
      setBoards(data.boards);
    } catch { toast.error(t('failedLoadBoards')); }
    finally { setLoading(false); }
  }, [t]);

  useEffect(() => { fetchBoards(); }, [fetchBoards]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setErrors({ title: t('boardTitleRequired') }); return; }
    setErrors({});
    setCreating(true);
    try {
      const { data } = await boardsAPI.create(form);
      setBoards((b) => [data.board, ...b]);
      setShowModal(false);
      setForm({ title: '', description: '', color: BOARD_COLORS[0] });
      toast.success(t('boardCreated'));
    } catch (err) {
      toast.error(err.response?.data?.message || t('failedCreateBoard'));
    } finally { setCreating(false); }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(t('deleteBoardConfirm', { title }))) return;
    try {
      await boardsAPI.delete(id);
      setBoards((b) => b.filter((board) => board._id !== id));
      toast.success(t('boardDeleted'));
    } catch { toast.error(t('failedDeleteBoard')); }
  };

  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.pageTitle}>{t('myBoards')}</h1>
            <p className={styles.pageSubtitle}>
              {boards.length} {boards.length !== 1 ? t('boards') : t('boards')} — {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <Button onClick={() => setShowModal(true)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {t('newBoard')}
          </Button>
        </div>

        {loading ? (
          <div className={styles.center}><Spinner size="lg" /></div>
        ) : boards.length === 0 ? (
          <div className={styles.empty}>
            <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="var(--gray-300)" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="3" /><path d="M3 9h18M9 21V9" />
            </svg>
            <p>{t('noBoards')}</p>
            <Button onClick={() => setShowModal(true)}>{t('createBoard')}</Button>
          </div>
        ) : (
          <div className={styles.grid}>
            {boards.map((board) => (
              <BoardCard key={board._id} board={board} onDelete={handleDelete} currentUserId={user?._id} t={t} />
            ))}
          </div>
        )}
      </main>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={t('createNewBoard')}>
        <form onSubmit={handleCreate} className={styles.createForm}>
          <Input
            label={t('boardTitle')}
            placeholder={t('boardTitlePlaceholder')}
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            error={errors.title}
            autoFocus
          />
          <Input
            label={t('description')}
            placeholder={t('descriptionPlaceholder')}
            as="textarea"
            rows={2}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <div className={styles.colorPicker}>
            <label className={styles.colorLabel}>{t('boardColor')}</label>
            <div className={styles.colors}>
              {BOARD_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`${styles.colorDot} ${form.color === c ? styles.selected : ''}`}
                  style={{ background: c }}
                  onClick={() => setForm((f) => ({ ...f, color: c }))}
                />
              ))}
            </div>
          </div>
          <div className={styles.modalActions}>
            <Button variant="secondary" onClick={() => setShowModal(false)} type="button">{t('cancel')}</Button>
            <Button type="submit" loading={creating}>{t('createBoard')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default DashboardPage;
