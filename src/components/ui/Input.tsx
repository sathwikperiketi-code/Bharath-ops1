import React, { useState } from 'react';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerClassName?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  type = 'text',
  className = '',
  containerClassName = '',
  id,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className={`w-full text-left font-sans ${containerClassName}`}>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
        >
          {label}
        </label>
      )}
      <div className="relative rounded-lg shadow-xs">
        {leftIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
            {leftIcon}
          </div>
        )}
        <input
          id={id}
          type={inputType}
          className={`
            block w-full rounded-lg border text-sm h-10 transition-colors focus:outline-none focus:ring-1
            ${leftIcon ? 'pl-9' : 'pl-3'}
            ${rightIcon || isPassword ? 'pr-9' : 'pr-3'}
            ${
              error
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500 text-rose-900 bg-rose-50/20 dark:bg-rose-900/10'
                : 'border-slate-200 dark:border-slate-800 focus:border-blue-500 focus:ring-blue-500 text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950'
            }
            ${className}
          `}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
        {!isPassword && rightIcon && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 dark:text-slate-500">
            {rightIcon}
          </div>
        )}
      </div>
      {error ? (
        <p className="mt-1.5 flex items-center text-xs text-rose-600 dark:text-rose-450">
          <AlertCircle className="w-3.5 h-3.5 mr-1 flex-shrink-0" />
          {error}
        </p>
      ) : helperText ? (
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-450">{helperText}</p>
      ) : null}
    </div>
  );
};
