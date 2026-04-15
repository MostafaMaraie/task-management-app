import React from 'react';
import styles from './Input.module.css';

const Input = React.forwardRef(({
  label,
  error,
  helperText,
  type = 'text',
  className = '',
  as: Tag = 'input',
  rows = 3,
  ...rest
}, ref) => (
  <div className={`${styles.wrapper} ${className}`}>
    {label && <label className={styles.label}>{label}</label>}
    {Tag === 'textarea' ? (
      <textarea
        ref={ref}
        rows={rows}
        className={`${styles.input} ${styles.textarea} ${error ? styles.error : ''}`}
        {...rest}
      />
    ) : (
      <input
        ref={ref}
        type={type}
        className={`${styles.input} ${error ? styles.error : ''}`}
        {...rest}
      />
    )}
    {error && <p className={styles.errorMsg}>{error}</p>}
    {!error && helperText && <p className={styles.helper}>{helperText}</p>}
  </div>
));

Input.displayName = 'Input';
export default Input;
