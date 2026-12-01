import React from 'react';

export const Skeleton = ({ className = '', ...props }) => {
  return (
    <div
      className={`animate-pulse bg-slate-200 rounded-xl dark:bg-slate-700 ${className}`}
      {...props}
    />
  );
};

export default Skeleton;
