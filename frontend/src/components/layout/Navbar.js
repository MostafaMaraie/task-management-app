import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import styles from './Navbar.module.css';
import toast from 'react-hot-toast';

const Avatar = ({ name, size = 32 }) => {
  const initials = name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '?';
  const colors = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
  const color = colors[name ? name.charCodeAt(0) % colors.length : 0];
  return (
    <div className={styles.avatar} style={{ width: size, height: size, background: color }}>
      {initials}
    </div>
  );
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const { isDark, toggle } = useTheme();
  const { lang, setLang, t, LANGUAGE_NAMES } = useLanguage();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success(t('loggedOut'));
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.brand}>
        <Link to="/dashboard" className={styles.logo}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 11l3 3L22 4" />
            <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
          </svg>
          TaskFlow
        </Link>
      </div>

      <div className={styles.right}>
        {/* Dark / Light mode toggle */}
        <button
          className={styles.themeToggle}
          onClick={toggle}
          title={isDark ? t('lightMode') : t('darkMode')}
          aria-label="Toggle dark mode"
        >
          {isDark ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="5" />
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
            </svg>
          )}
        </button>

        {/* Language selector */}
        <div className={styles.langMenu}>
          <button
            className={styles.langBtn}
            onClick={() => setLangOpen((o) => !o)}
            title="Change language"
            aria-label="Change language"
          >
            <span>{LANGUAGE_NAMES[lang].flag}</span>
            <span className={styles.langCode}>{lang.toUpperCase()}</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
          {langOpen && (
            <div className={styles.langDropdown}>
              {Object.entries(LANGUAGE_NAMES).map(([code, { label, flag }]) => (
                <button
                  key={code}
                  className={`${styles.langOption} ${lang === code ? styles.langActive : ''}`}
                  onClick={() => { setLang(code); setLangOpen(false); }}
                >
                  <span>{flag}</span>
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={styles.userMenu}>
          <button className={styles.userBtn} onClick={() => setMenuOpen((o) => !o)}>
            <Avatar name={user?.name} />
            <span className={styles.userName}>{user?.name}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
          {menuOpen && (
            <div className={styles.dropdown}>
              <div className={styles.dropdownUser}>
                <Avatar name={user?.name} size={36} />
                <div>
                  <p className={styles.dropdownName}>{user?.name}</p>
                  <p className={styles.dropdownEmail}>{user?.email}</p>
                </div>
              </div>
              <hr className={styles.divider} />
              <button className={styles.dropdownItem} onClick={() => { setMenuOpen(false); navigate('/dashboard'); }}>
                {t('dashboard')}
              </button>
              <button className={styles.dropdownItem + ' ' + styles.danger} onClick={handleLogout}>
                {t('signOut')}
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export { Avatar };
export default Navbar;
