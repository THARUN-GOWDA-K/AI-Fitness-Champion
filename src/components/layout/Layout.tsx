import { Header, BottomNavigation, SidebarNavigation } from './Navigation';
import { colors } from '../../styles/colors';
import { motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { Sparkles, SlidersHorizontal, MoveUpRight, Minimize2, Maximize2, Waves } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
  userName?: string;
}

export const MainLayout = ({ children, userName }: LayoutProps) => {
  const navigate = useNavigate();
  const [showPanel, setShowPanel] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [compactMode, setCompactMode] = useState(
    () => localStorage.getItem('ui-compact-mode') === 'true'
  );
  const [reduceMotion, setReduceMotion] = useState(
    () => localStorage.getItem('ui-reduce-motion') === 'true'
  );
  const [tipIndex, setTipIndex] = useState(0);

  const liveTips = useMemo(
    () => [
      'Try 10-minute micro workouts between meetings.',
      'Protein after sessions improves recovery quality.',
      'Hydration consistency boosts training output.',
      'Use progress charts weekly, not daily, for trends.',
    ],
    []
  );

  useEffect(() => {
    localStorage.setItem('ui-compact-mode', String(compactMode));
    document.documentElement.dataset.density = compactMode ? 'compact' : 'comfortable';
  }, [compactMode]);

  useEffect(() => {
    localStorage.setItem('ui-reduce-motion', String(reduceMotion));
    document.documentElement.dataset.motion = reduceMotion ? 'reduced' : 'normal';
  }, [reduceMotion]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTipIndex((prev) => (prev + 1) % liveTips.length);
    }, 4600);

    return () => window.clearInterval(timer);
  }, [liveTips]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setShowQuickActions((prev) => !prev);
      }

      if (event.key === 'Escape') {
        setShowQuickActions(false);
      }
    };

    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const quickActions = [
    { label: 'Open Home', description: 'Go to dashboard', action: () => navigate('/') },
    { label: 'Open Workouts', description: 'View and log sessions', action: () => navigate('/workouts') },
    { label: 'Open Nutrition', description: 'Track meals and macros', action: () => navigate('/nutrition') },
    { label: 'Open Progress', description: 'Review charts and trends', action: () => navigate('/progress') },
    { label: 'Open Tools', description: 'Use calculators and utilities', action: () => navigate('/more') },
    {
      label: 'Scroll To Top',
      description: 'Jump to the top of current page',
      action: () => {
        const container = document.querySelector('main');
        if (container) {
          container.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        }
      },
    },
  ];

  return (
    <div
      className="app-shell relative flex flex-col lg:flex-row h-screen overflow-hidden"
      style={{
        backgroundColor: colors.background.primary,
        backgroundImage: `radial-gradient(70rem 35rem at -10% -10%, ${colors.primary.light} 0%, transparent 50%), radial-gradient(60rem 30rem at 110% 20%, rgba(59,130,246,0.08) 0%, transparent 45%)`,
      }}
    >
      <div className="pointer-events-none absolute inset-0 opacity-50">
        <div className="floating-orb floating-orb-a" />
        <div className="floating-orb floating-orb-b" />
      </div>

      <Header userName={userName} />
      <SidebarNavigation />

      <motion.main
        className="flex-1 overflow-auto pb-20 lg:pb-0 relative z-10"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <div className="max-w-7xl mx-auto p-4 sm:p-6">
          {children}
        </div>
      </motion.main>

      <BottomNavigation />

      <div className="fixed left-4 bottom-24 lg:bottom-6 z-50 flex flex-col items-start gap-3">
        {showPanel && (
          <motion.div
            className="surface-card w-[min(92vw,22rem)] p-4"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm uppercase tracking-[0.08em]" style={{ color: colors.text.secondary }}>
                Experience Panel
              </h3>
              <Sparkles size={15} style={{ color: colors.primary.main }} />
            </div>

            <div className="section-block">
              <button
                type="button"
                className="flex items-center justify-between rounded-xl px-3 py-2 border"
                style={{ borderColor: colors.border.light }}
                onClick={() => setCompactMode((prev) => !prev)}
              >
                <span className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                  Compact spacing
                </span>
                {compactMode ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>

              <button
                type="button"
                className="flex items-center justify-between rounded-xl px-3 py-2 border"
                style={{ borderColor: colors.border.light }}
                onClick={() => setReduceMotion((prev) => !prev)}
              >
                <span className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                  Reduced motion
                </span>
                <Waves size={16} />
              </button>

              <button
                type="button"
                className="flex items-center justify-between rounded-xl px-3 py-2 border"
                style={{ borderColor: colors.border.light }}
                onClick={() => {
                  const container = document.querySelector('main');
                  if (container) {
                    container.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
                  }
                }}
              >
                <span className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                  Scroll to top
                </span>
                <MoveUpRight size={16} />
              </button>

              <div className="rounded-xl p-3" style={{ backgroundColor: colors.background.secondary }}>
                <div className="text-xs mb-1" style={{ color: colors.text.tertiary }}>
                  Live tip
                </div>
                <div className="text-sm font-medium" style={{ color: colors.secondary.main }}>
                  {liveTips[tipIndex]}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        <button
          type="button"
          onClick={() => setShowPanel((prev) => !prev)}
          className="h-11 w-11 rounded-full shadow-lg border flex items-center justify-center"
          style={{
            backgroundColor: '#fff',
            borderColor: colors.border.light,
            color: colors.primary.main,
          }}
          aria-label="Toggle experience panel"
        >
          <SlidersHorizontal size={18} />
        </button>

        <button
          type="button"
          onClick={() => setShowQuickActions((prev) => !prev)}
          className="h-11 px-4 rounded-full shadow-lg border flex items-center justify-center gap-2 text-sm font-semibold"
          style={{
            backgroundColor: '#fff',
            borderColor: colors.border.light,
            color: colors.secondary.main,
          }}
          aria-label="Open quick actions"
        >
          Quick Actions
          <span className="rounded-md px-1.5 py-0.5 text-[11px]" style={{ backgroundColor: colors.background.secondary, color: colors.text.tertiary }}>
            Ctrl/⌘ K
          </span>
        </button>
      </div>

      {showQuickActions && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-20"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.25)', backdropFilter: 'blur(4px)' }}
          onClick={() => setShowQuickActions(false)}
        >
          <motion.div
            className="surface-card w-[min(100%,42rem)] p-4 sm:p-5"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold" style={{ color: colors.secondary.main }}>
                Quick Actions
              </h3>
              <span className="text-xs" style={{ color: colors.text.tertiary }}>Press Esc to close</span>
            </div>

            <div className="section-block">
              {quickActions.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className="text-left rounded-xl border px-4 py-3 hover:shadow-sm"
                  style={{ borderColor: colors.border.light, backgroundColor: '#fff' }}
                  onClick={() => {
                    item.action();
                    setShowQuickActions(false);
                  }}
                >
                  <div className="font-semibold" style={{ color: colors.secondary.main }}>{item.label}</div>
                  <div className="text-sm" style={{ color: colors.text.tertiary }}>{item.description}</div>
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
