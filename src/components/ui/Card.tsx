import React from 'react';
import { motion } from 'motion/react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass' | 'borderless';
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  hoverEffect = false,
  className = '',
  id,
  ...props
}) => {
  const baseStyle = 'rounded-xl text-slate-900 dark:text-slate-100 transition-shadow';
  
  const variants = {
    default: 'bg-white border border-slate-200/80 dark:bg-slate-950 dark:border-slate-800 shadow-xs',
    glass: 'bg-white/70 backdrop-blur-md border border-white/20 dark:bg-slate-950/60 dark:border-slate-900 shadow-sm',
    borderless: 'bg-slate-50 dark:bg-slate-900/40 border-0',
  };

  const hoverStyle = hoverEffect ? 'hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer' : '';

  return (
    <div
      id={id}
      className={`${baseStyle} ${variants[variant]} ${hoverStyle} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className = '', ...props }) => (
  <div className={`p-6 pb-4 border-b border-slate-100 dark:border-slate-900 ${className}`} {...props}>
    {children}
  </div>
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ children, className = '', ...props }) => (
  <h3 className={`text-base font-semibold font-sans text-slate-950 dark:text-white leading-tight ${className}`} {...props}>
    {children}
  </h3>
);

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({ children, className = '', ...props }) => (
  <p className={`text-xs text-slate-500 dark:text-slate-400 mt-1 leading-normal ${className}`} {...props}>
    {children}
  </p>
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className = '', ...props }) => (
  <div className={`p-6 ${className}`} {...props}>
    {children}
  </div>
);

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className = '', ...props }) => (
  <div className={`p-6 pt-4 border-t border-slate-100 dark:border-slate-900 flex items-center justify-end gap-2 ${className}`} {...props}>
    {children}
  </div>
);
