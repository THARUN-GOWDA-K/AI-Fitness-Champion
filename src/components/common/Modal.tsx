import { colors } from '../../styles/colors';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  title: string;
  children: any;
  onClose: () => void;
  footer?: any;
  size?: 'sm' | 'md' | 'lg';
}

export const Modal = ({
  isOpen,
  title,
  children,
  onClose,
  footer,
  size = 'md',
}: ModalProps) => {
  const sizeStyles = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 backdrop-blur-sm z-40 flex items-center justify-center"
            style={{
              backgroundColor: colors.surface.overlay,
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className={`fixed inset-0 z-50 flex items-center justify-center p-4`}
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              className={`bg-white rounded-2xl shadow-2xl ${sizeStyles[size]} w-full overflow-hidden`}
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ 
                type: 'spring',
                stiffness: 300,
                damping: 30,
                duration: 0.3
              }}
            >
              {/* Header */}
              <div 
                className="flex items-center justify-between px-6 py-5 border-b transition-colors duration-200"
                style={{ 
                  borderColor: colors.border.light,
                  background: `linear-gradient(135deg, ${colors.background.primary}, ${colors.primary.light})`,
                }}
              >
                <h2 
                  className="text-xl font-bold gradient-text"
                  style={{ color: colors.secondary.main }}
                >
                  {title}
                </h2>
                <motion.button
                  onClick={onClose}
                  className="p-1 rounded-lg transition-all duration-200 flex items-center justify-center"
                  style={{
                    color: colors.text.tertiary,
                    backgroundColor: `${colors.border.light}40`,
                  }}
                  whileHover={{ 
                    backgroundColor: colors.border.light,
                    color: colors.text.secondary,
                  }}
                  whileTap={{ scale: 0.95 }}
                >
                  <X size={24} />
                </motion.button>
              </div>

              {/* Content */}
              <motion.div 
                className="px-6 py-5 max-h-[60vh] overflow-y-auto"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.3 }}
              >
                {children}
              </motion.div>

              {/* Footer */}
              {footer && (
                <motion.div 
                  className="px-6 py-5 border-t flex gap-3 flex-wrap bg-gray-50"
                  style={{ borderColor: colors.border.light }}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, duration: 0.3 }}
                >
                  {footer}
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
