import React, { useState } from 'react';
import { Eye, EyeSlash } from '@phosphor-icons/react';

interface InputProps {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  showPasswordToggle?: boolean;
  disabled?: boolean;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: string;
  className?: string;
  required?: boolean;
  name?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  icon,
  showPasswordToggle = false,
  disabled = false,
  value,
  onChange,
  placeholder,
  type: initialType = 'text',
  className = '',
  required = false,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const type = showPasswordToggle && initialType === 'password' ? (showPassword ? 'text' : 'password') : initialType;

  const inputClasses = `
    w-full px-3 sm:px-4 py-2 border border-secondary-300 rounded-lg
    focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
    ${icon ? 'pl-10' : ''}
    ${type === 'password' ? 'pr-10' : ''}
    ${disabled ? 'bg-secondary-100 cursor-not-allowed' : 'bg-white'}
    ${error ? 'border-red-500' : ''}
    text-sm sm:text-base
    ${className}
  `;

  return (
    <div>
      {label && (
        <label className={`block text-sm font-medium text-secondary-700 mb-1 ${error ? 'text-red-600' : ''}`}>
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            {icon}
          </div>
        )}
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          className={inputClasses}
        />
        {showPasswordToggle && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
          >
            {showPassword ? (
              <EyeSlash size={20} weight="regular" className="text-secondary-400" />
            ) : (
              <Eye size={20} weight="regular" className="text-secondary-400" />
            )}
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
};
