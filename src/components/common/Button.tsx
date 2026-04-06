import { colors } from '../../styles/colors';
import { useState } from 'react';
import type { CSSProperties, MouseEventHandler } from 'react';

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  loading?: boolean;
  children: any;
  disabled?: boolean;
  className?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  type?: 'button' | 'submit' | 'reset';
  style?: CSSProperties;
  icon?: any;
  [key: string]: any;
}

export const Button = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  disabled = false,
  className = '',
  children,
  style: customStyle,
  icon: Icon,
  ...props
}: ButtonProps) => {
  const [isPressed, setIsPressed] = useState(false);
  
  // Base styles with improved transitions and states
  const baseStyles = 'font-semibold rounded-xl transition-all duration-200 ease-out flex items-center justify-center gap-2 focus:outline-none active:scale-95 relative overflow-hidden';
  
  // Size styles
  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm min-h-8',
    md: 'px-5 py-2.5 text-base min-h-10',
    lg: 'px-7 py-3.5 text-lg min-h-12',
  };
  
  // Variant styles based on enhanced colors
  const variantConfigs: Record<string, any> = {
    primary: {
      background: colors.gradient.primary,
      textColor: colors.primary.contrast,
      borderColor: colors.primary.dark,
      shadowColor: 'rgba(172, 200, 162, 0.3)',
      hoverShadow: colors.shadow.hover,
      focusBorder: `2px solid ${colors.primary.main}`,
    },
    secondary: {
      background: colors.gradient.secondary,
      textColor: colors.text.inverse,
      borderColor: colors.secondary.main,
      shadowColor: 'rgba(26, 37, 23, 0.3)',
      hoverShadow: colors.shadow.hover,
      focusBorder: `2px solid ${colors.secondary.main}`,
    },
    success: {
      background: colors.gradient.success,
      textColor: colors.text.inverse,
      borderColor: colors.success,
      shadowColor: 'rgba(34, 197, 94, 0.3)',
      hoverShadow: colors.shadow.hover,
      focusBorder: `2px solid ${colors.success}`,
    },
    danger: {
      background: colors.gradient.danger,
      textColor: colors.text.inverse,
      borderColor: colors.danger,
      shadowColor: 'rgba(239, 68, 68, 0.3)',
      hoverShadow: colors.shadow.hover,
      focusBorder: `2px solid ${colors.danger}`,
    },
    outline: {
      background: 'transparent',
      textColor: colors.primary.main,
      borderColor: colors.primary.main,
      border: `2px solid ${colors.primary.main}`,
      shadowColor: 'transparent',
      hoverShadow: 'none',
      focusBorder: `2px solid ${colors.primary.main}`,
      hoverBg: colors.primary.light,
    },
    ghost: {
      background: 'transparent',
      textColor: colors.text.primary,
      borderColor: 'transparent',
      shadowColor: 'transparent',
      hoverShadow: 'none',
      focusBorder: `2px solid ${colors.state.focus}`,
      hoverBg: colors.state.hover,
    },
  };

  const config = variantConfigs[variant];
  const isDisabled = disabled || loading;
  
  const getHoverStyle = () => {
    if (isDisabled) return {};
    if (variant === 'outline' || variant === 'ghost') {
      return {
        backgroundColor: (variantConfigs[variant] as any).hoverBg,
      };
    }
    return {
      boxShadow: (variantConfigs[variant] as any).hoverShadow,
      transform: 'translateY(-2px)',
    };
  };

  const getInlineStyle = () => {
    const cfg = variantConfigs[variant] as any;
    const baseStyle = {
      background: cfg.background,
      color: cfg.textColor,
      border: cfg.border || `2px solid ${cfg.borderColor}`,
      boxShadow: `0 4px 12px -4px ${cfg.shadowColor}`,
      ...(isPressed ? { transform: 'scale(0.97)' } : {}),
      ...(customStyle || {}),
    } as any;
    return baseStyle;
  };
  
  return (
    <button
      disabled={isDisabled}
      className={`
        ${baseStyles}
        ${sizeStyles[size]}
        ${fullWidth ? 'w-full' : ''}
        ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:shadow-md'}
        ${className}
      `}
      style={getInlineStyle()}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => setIsPressed(false)}
      onFocus={(e) => {
        e.currentTarget.style.outline = 'none';
      }}
      {...props}
    >
      {/* Ripple effect background */}
      {!isDisabled && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(circle, ${config.textColor}15 0%, transparent 70%)`,
            opacity: isPressed ? 1 : 0,
            transition: 'opacity 200ms ease-out',
          }}
        />
      )}
      
      {/* Content container */}
      <div className="flex items-center justify-center gap-2 relative z-10">
        {loading && (
          <svg className="animate-spin h-5 w-5 flex-shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        )}
        {Icon && !loading && <Icon size={size === 'sm' ? 16 : size === 'lg' ? 24 : 20} />}
        {children}
      </div>
    </button>
  );
};
