import React from 'react';
import styles from './Button.module.css';
import Spinner from './Spinner';

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  onClick,
  type = 'button',
  className = '',
  ...rest
}) => (
  <button
    type={type}
    className={`${styles.btn} ${styles[variant]} ${styles[size]} ${fullWidth ? styles.fullWidth : ''} ${className}`}
    onClick={onClick}
    disabled={disabled || loading}
    {...rest}
  >
    {loading && <Spinner size="sm" />}
    {children}
  </button>
);

export default Button;
