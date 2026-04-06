/**
 * AI Fitness Companion Color Palette
 * Based on Soft Sage (#ACC8A2) and Deep Olive (#1A2517)
 * Enhanced with gradients, states, and improved accessibility
 */

export const colors = {
  // Primary Colors
  primary: {
    main: '#ACC8A2',      // Soft Sage - Primary brand color
    dark: '#8FA679',      // Darker sage for hover states
    light: '#E8F1E5',     // Light sage for backgrounds
    lighter: '#F5F9F2',   // Very light sage for subtle backgrounds
    contrast: '#1A2517',  // Deep olive for text on sage
    hover: '#9BB568',     // Hover state
    active: '#7E8E5F',    // Active state
  },
  
  // Secondary Colors
  secondary: {
    main: '#1A2517',      // Deep Olive - Primary text and headers
    medium: '#2F3D29',    // Mid-tone olive for secondary text
    light: '#4A5A41',     // Lighter olive for borders
    lighter: '#67785C',   // Even lighter olive
  },
  
  // Semantic Colors
  success: '#22C55E',     // Green for positive actions
    success_light: '#DCFCE7',
    success_dark: '#15803D',
  warning: '#F59E0B',     // Amber for warnings
    warning_light: '#FEF3C7',
    warning_dark: '#B45309',
  danger: '#EF4444',      // Red for errors and dangerous actions
    danger_light: '#FEE2E2',
    danger_dark: '#991B1B',
  info: '#3B82F6',        // Blue for informational messages
    info_light: '#DBEAFE',
    info_dark: '#1E40AF',
  
  // Neutral Colors
  neutral: {
    white: '#FFFFFF',
    black: '#000000',
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },
  
  // Background Colors
  background: {
    primary: '#FFFFFF',
    secondary: '#E8F1E5',   // Light sage
    tertiary: '#F9FAFB',
    overlay: '#F5F9F2',
  },
  
  // Text Colors
  text: {
    primary: '#1A2517',      // Deep olive
    secondary: '#2F3D29',    // Mid-tone olive
    tertiary: '#4A5A41',     // Light olive
    quaternary: '#67785C',   // Lighter olive
    muted: '#6B7280',
    inverse: '#FFFFFF',
    disabled: '#9CA3AF',
  },
  
  // Surface Colors
  surface: {
    default: '#FFFFFF',
    elevated: '#F9FAFB',
    overlay: 'rgba(26, 37, 23, 0.5)',
    hover: '#F5F9F2',
  },
  
  // Border Colors
  border: {
    light: '#E5E7EB',
    default: '#D1D5DB',
    dark: '#9CA3AF',
    focus: '#ACC8A2',
  },
  
  // State Colors
  state: {
    focus: '#ACC8A2',
    hover: '#E8F1E5',
    active: '#ACC8A2',
    disabled: '#D1D5DB',
  },
  
  // Gradients (for backgrounds, buttons, etc.)
  gradient: {
    primary: 'linear-gradient(140deg, #ACC8A2, #8FA679)',
    secondary: 'linear-gradient(140deg, #1A2517, #2F3D29)',
    success: 'linear-gradient(140deg, #22C55E, #16A34A)',
    warning: 'linear-gradient(140deg, #F59E0B, #D97706)',
    danger: 'linear-gradient(140deg, #EF4444, #DC2626)',
    info: 'linear-gradient(140deg, #3B82F6, #2563EB)',
    light: 'linear-gradient(140deg, #E8F1E5, #F5F9F2)',
  },
  
  // Shadow
  shadow: {
    sm: '0 1px 2px 0 rgba(26, 37, 23, 0.05)',
    md: '0 4px 6px -1px rgba(26, 37, 23, 0.1)',
    lg: '0 10px 15px -3px rgba(26, 37, 23, 0.1)',
    xl: '0 20px 25px -5px rgba(26, 37, 23, 0.1)',
    hover: '0 15px 30px -5px rgba(26, 37, 23, 0.15)',
  },
} as const;
