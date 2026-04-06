import { colors } from '../../styles/colors';
import { motion } from 'motion/react';

interface CardProps {
  children: any;
  className?: string;
  bordered?: boolean;
  hoverable?: boolean;
  elevated?: boolean;
  onClick?: () => void;
  animate?: boolean;
}

export const Card = ({
  children,
  className = '',
  bordered = false,
  hoverable = false,
  elevated = false,
  onClick,
  animate = true,
}: CardProps) => {
  const cardContent = (
    <div
      onClick={onClick}
      className={`
        rounded-2xl p-5 sm:p-6 transition-all duration-300 ease-out
        ${hoverable ? 'cursor-pointer' : ''}
        ${elevated ? 'shadow-lg' : 'shadow-md'}
        ${className}
      `}
      style={{
        backgroundColor: colors.background.primary,
        border: bordered ? `2px solid ${colors.border.light}` : 'none',
        boxShadow: elevated 
          ? `0 10px 25px -5px rgba(26, 37, 23, 0.12)` 
          : `0 4px 12px -2px rgba(26, 37, 23, 0.08)`,
      }}
      onMouseEnter={(e) => {
        if (hoverable) {
          e.currentTarget.style.boxShadow = colors.shadow.hover;
          e.currentTarget.style.transform = 'translateY(-2px)';
        }
      }}
      onMouseLeave={(e) => {
        if (hoverable) {
          e.currentTarget.style.boxShadow = `0 4px 12px -2px rgba(26, 37, 23, 0.08)`;
          e.currentTarget.style.transform = 'translateY(0)';
        }
      }}
    >
      {children}
    </div>
  );

  if (animate) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        {cardContent}
      </motion.div>
    );
  }

  return cardContent;
};
