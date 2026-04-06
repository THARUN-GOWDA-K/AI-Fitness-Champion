import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Dumbbell, Apple, TrendingUp, Settings, LogOut, Sparkles } from 'lucide-react';
import { useAuth } from '../../hooks';
import { colors } from '../../styles/colors';
import { motion } from 'motion/react';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/workouts', icon: Dumbbell, label: 'Workouts' },
  { path: '/nutrition', icon: Apple, label: 'Nutrition' },
  { path: '/progress', icon: TrendingUp, label: 'Progress' },
  { path: '/more', icon: Settings, label: 'Tools' },
];

export const Header = ({ userName }: { userName?: string }) => {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <header
      className="sticky top-0 z-40 px-4 sm:px-6 py-4 backdrop-blur-xl glass-nav transition-all duration-300"
      style={{
        borderBottom: `1px solid ${colors.border.light}`,
        backgroundColor: 'rgba(255, 255, 255, 0.72)',
      }}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <motion.div
            className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-lg pulse-ring transition-all duration-300 group-hover:scale-110"
            style={{
              background: colors.gradient.primary,
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Sparkles size={18} />
          </motion.div>
          <div className="hidden sm:block">
            <motion.div 
              className="text-xl font-bold leading-tight gradient-text"
              style={{ color: colors.secondary.main }}
            >
              AI Fitness Companion
            </motion.div>
            <div className="text-xs" style={{ color: colors.text.tertiary }}>
              Dynamic coaching tools
            </div>
          </div>
        </Link>

        {userName && (
          <motion.div
            className="flex items-center gap-3 px-3 py-2 rounded-xl border glass-chip transition-all duration-300"
            style={{
              color: colors.text.secondary,
              borderColor: colors.border.light,
              backgroundColor: 'rgba(255,255,255,0.85)',
            }}
            whileHover={{ y: -2 }}
          >
            <motion.div 
              className="w-2 h-2 rounded-full flex-shrink-0" 
              style={{ backgroundColor: colors.success }}
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <div className="leading-tight">
              <div className="text-[11px]" style={{ color: colors.text.tertiary }}>{greeting}</div>
              <span className="text-sm font-semibold">{userName}</span>
            </div>
          </motion.div>
        )}
      </div>
    </header>
  );
};

export const BottomNavigation = () => {
  const location = useLocation();

  return (
    <nav
      className="fixed bottom-3 left-3 right-3 border flex justify-around lg:hidden rounded-2xl backdrop-blur-xl z-50 glass-nav transition-all duration-300"
      style={{
        borderColor: colors.border.light,
        backgroundColor: 'rgba(255,255,255,0.95)',
        boxShadow: colors.shadow.lg,
      }}
    >
      {navItems.map(({ path, icon: Icon, label }) => {
        const isActive = location.pathname === path;
        return (
          <motion.div key={path} whileTap={{ scale: 0.92 }} className="flex-1">
            <Link
              to={path}
              aria-current={isActive ? 'page' : undefined}
              aria-label={label}
              className={`
                relative flex flex-col items-center justify-center py-3.5 px-2
                transition-all duration-200 text-xs font-semibold min-h-[72px]
              `}
              style={{
                color: isActive ? colors.primary.main : colors.text.tertiary,
              }}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-active-pill"
                  className="absolute inset-1 rounded-xl -z-10"
                  style={{ backgroundColor: colors.primary.light }}
                  transition={{ type: 'spring', stiffness: 350, damping: 26 }}
                />
              )}
              <motion.span 
                className="relative z-10"
                animate={isActive ? { scale: 1.2 } : { scale: 1 }}
                transition={{ duration: 0.2 }}
              >
                <Icon size={20} />
              </motion.span>
              <span className="relative z-10 mt-1 text-[11px] font-semibold tracking-wide">{label}</span>
              {isActive && (
                <span
                  className="relative z-10 mt-1 h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: colors.primary.main }}
                />
              )}
            </Link>
          </motion.div>
        );
      })}
    </nav>
  );
};

export const SidebarNavigation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <aside
      className="hidden lg:flex flex-col w-72 p-5 border-r relative z-10 glass-nav transition-all duration-300"
      style={{
        borderRightColor: colors.border.light,
        backgroundColor: 'rgba(255,255,255,0.72)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <div className="px-3 mb-6">
        <p className="text-xs uppercase tracking-[0.16em] font-semibold" style={{ color: colors.text.tertiary }}>
          Navigation
        </p>
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map(({ path, icon: Icon, label }, index) => {
          const isActive = location.pathname === path;
          return (
            <motion.div
              key={path}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.04 * index, duration: 0.3 }}
            >
              <Link
                to={path}
                aria-current={isActive ? 'page' : undefined}
                className="relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group"
                style={{
                  backgroundColor: isActive ? colors.primary.main : 'transparent',
                  color: isActive ? colors.primary.contrast : colors.text.secondary,
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = colors.primary.light;
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <motion.span 
                  className="flex-shrink-0"
                  animate={isActive ? { scale: 1.1, rotate: 0 } : { scale: 1, rotate: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Icon size={20} />
                </motion.span>
                <span className="font-semibold flex-1">{label}</span>
                {isActive && (
                  <motion.span
                    className="absolute right-3 h-2 w-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: colors.primary.contrast }}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 350, damping: 26 }}
                  />
                )}
              </Link>
            </motion.div>
          );
        })}
      </nav>

      <div className="mt-4 rounded-xl p-3 border" style={{ borderColor: colors.border.light, backgroundColor: colors.background.overlay }}>
        <p className="text-[11px] uppercase tracking-[0.12em] font-semibold" style={{ color: colors.text.tertiary }}>
          Tip
        </p>
        <p className="text-sm mt-1" style={{ color: colors.text.secondary }}>
          Use the bottom nav on mobile and quick actions with Ctrl/⌘ K for faster navigation.
        </p>
      </div>

      <motion.button
        onClick={handleLogout}
        className="flex items-center gap-3 px-4 py-3 rounded-xl w-full transition-all duration-200 text-left border font-semibold mt-4"
        style={{
          color: colors.danger,
          borderColor: `${colors.danger}30`,
          backgroundColor: colors.danger_light,
        }}
        whileHover={{ 
          y: -2,
          backgroundColor: `${colors.danger}15`,
          borderColor: `${colors.danger}50`,
        }}
        whileTap={{ scale: 0.97 }}
      >
        <LogOut size={20} />
        <span>Logout</span>
      </motion.button>
    </aside>
  );
};
