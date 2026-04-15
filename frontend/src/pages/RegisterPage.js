import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import toast from 'react-hot-toast';
import styles from './AuthPage.module.css';

const RegisterPage = () => {
  const { register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = t('nameRequired');
    if (!form.email) errs.email = t('emailRequired');
    if (form.password.length < 6) errs.password = t('passwordMinError');
    if (form.password !== form.confirm) errs.confirm = t('passwordsNoMatch');
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      await register(form.name.trim(), form.email, form.password);
      toast.success(t('accountCreated'));
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || t('registrationFailed'));
    } finally {
      setLoading(false);
    }
  };

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.logoIcon}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
            </svg>
          </div>
          <h1 className={styles.title}>{t('createAccount')}</h1>
          <p className={styles.subtitle}>{t('getStarted')}</p>
        </div>
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <Input label={t('fullName')} placeholder={t('fullNamePlaceholder')} value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" />
          <Input label={t('email')} type="email" placeholder={t('emailPlaceholder')} value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
          <Input label={t('password')} type="password" placeholder={t('passwordMinLength')} value={form.password} onChange={set('password')} error={errors.password} autoComplete="new-password" />
          <Input label={t('confirmPassword')} type="password" placeholder={t('confirmPasswordPlaceholder')} value={form.confirm} onChange={set('confirm')} error={errors.confirm} autoComplete="new-password" />
          <Button type="submit" fullWidth loading={loading} size="lg">
            {t('createAccount')}
          </Button>
        </form>
        <p className={styles.footer}>
          {t('alreadyHaveAccount')}{' '}
          <Link to="/login" className={styles.link}>{t('signIn')}</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
