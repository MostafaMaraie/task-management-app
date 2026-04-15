import React from 'react';
import styles from './Badge.module.css';

const PRIORITY_MAP = {
  low: { label: 'Low', cls: 'low' },
  medium: { label: 'Medium', cls: 'medium' },
  high: { label: 'High', cls: 'high' },
  critical: { label: 'Critical', cls: 'critical' },
};

const PriorityBadge = ({ priority }) => {
  const config = PRIORITY_MAP[priority] || PRIORITY_MAP.medium;
  return <span className={`${styles.badge} ${styles[config.cls]}`}>{config.label}</span>;
};

const Badge = ({ children, variant = 'default', className = '' }) => (
  <span className={`${styles.badge} ${styles[variant]} ${className}`}>{children}</span>
);

export { PriorityBadge };
export default Badge;
