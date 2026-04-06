import { colors } from '../../styles/colors';
import { useState } from 'react';

interface InputProps {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: any;
  className?: string;
  type?: string;
  name?: string;
  value?: any;
  required?: boolean;
  placeholder?: string;
  onChange?: (e: any) => void;
  onBlur?: (e: any) => void;
  onFocus?: (e: any) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  [key: string]: any;
}

export const Input = ({
  label,
  error,
  helperText,
  icon: IconComponent,
  className = '',
  disabled = false,
  ...props
}: InputProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const [hasValue, setHasValue] = useState(!!props.value);

  const handleFocus = (e: any) => {
    setIsFocused(true);
    props.onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    setHasValue(!!e.target.value);
    props.onBlur?.(e);
  };

  const handleChange = (e: any) => {
    setHasValue(!!e.target.value);
    props.onChange?.(e);
  };

  const focusBorderColor = error ? colors.danger : colors.primary.main;
  const focusRingColor = error ? colors.danger_light : colors.primary.light;

  return (
    <div className="w-full">
      {label && (
        <label
          className="block text-sm font-semibold mb-2"
          style={{ color: colors.text.primary }}
        >
          {label}
          {props.required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <div className="relative group">
        {IconComponent && (
          <div 
            className="absolute left-3 top-1/2 transform -translate-y-1/2 flex items-center pointer-events-none transition-colors duration-200"
            style={{ color: isFocused ? focusBorderColor : colors.text.tertiary }}
          >
            {IconComponent}
          </div>
        )}
        
        <input
          className={`
            w-full px-4 py-2.5 rounded-lg border-2 transition-all duration-200
            focus:outline-none
            placeholder-gray-400 disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-100
            ${error ? 'border-red-500' : isFocused ? 'border-transparent' : 'border-gray-200'}
            ${IconComponent ? 'pl-10' : ''}
            ${className}
          `}
          style={{
            backgroundColor: isFocused || hasValue ? colors.background.primary : colors.neutral[50],
            color: colors.text.primary,
            borderColor: error ? colors.danger : isFocused ? focusBorderColor : colors.border.light,
            boxShadow: isFocused ? `0 0 0 3px ${focusRingColor}` : 'none',
          }}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onChange={handleChange}
          disabled={disabled}
          {...props}
        />

        {/* Animated underline */}
        <div
          className="absolute bottom-0 left-0 h-0.5 rounded-full transition-all duration-300"
          style={{
            width: isFocused ? '100%' : '0%',
            background: error ? colors.danger : colors.primary.main,
            backgroundColor: error ? colors.danger : colors.primary.main,
          }}
        />
      </div>
      
      {error && (
        <div className="flex items-center gap-1.5 mt-1.5">
          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" style={{ color: colors.danger }}>
            <path fillRule="evenodd" d="M18.169 12.588a4 4 0 01-5.752 5.752L10 12.768l-2.417 2.572a4 4 0 105.752-5.752L12.232 10l2.417-2.417a4 4 0 00-5.752-5.752L10 7.232 7.583 4.815a4 4 0 105.752 5.752L7.768 10l-2.417 2.417a4 4 0 005.752 5.752L10 12.768l2.417 2.572" clipRule="evenodd" />
          </svg>
          <p className="text-sm font-medium" style={{ color: colors.danger }}>
            {error}
          </p>
        </div>
      )}
      
      {helperText && !error && (
        <div className="flex items-center gap-1.5 mt-1.5">
          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" style={{ color: colors.info }}>
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <p className="text-sm" style={{ color: colors.text.tertiary }}>
            {helperText}
          </p>
        </div>
      )}
    </div>
  );
};
