import React from 'react';
import styles from './Spinner.module.css';

const Spinner = ({ fullScreen, size = 'md' }) => {
  const spinner = <div className={`${styles.spinner} ${styles[size]}`} />;
  if (fullScreen) {
    return <div className={styles.fullScreen}>{spinner}</div>;
  }
  return spinner;
};

export default Spinner;
