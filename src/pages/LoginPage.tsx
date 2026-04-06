import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button, Input } from '../components/common';
import { useForm, useAuth } from '../hooks';
import { loginSchema, LoginFormData } from '../utils/validation';
import { colors } from '../styles/colors';
import { Eye, EyeOff, Mail, Lock, Zap, ArrowRight } from 'lucide-react';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login, user, error: authError } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const form = useForm<LoginFormData>(
    { email: '', password: '' },
    async (values) => {
      setIsLoading(true);
      try {
        await login(values);
        navigate('/');
      } finally {
        setIsLoading(false);
      }
    },
    loginSchema
  );

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{
        background: `linear-gradient(135deg, ${colors.primary.main} 0%, ${colors.secondary.main} 100%)`,
      }}
    >
      {/* Animated background blobs */}
      <div 
        className="absolute top-0 left-0 w-96 h-96 rounded-full blur-3xl opacity-20 animate-pulse"
        style={{ backgroundColor: colors.primary.light }}
      />
      <div 
        className="absolute bottom-0 right-0 w-96 h-96 rounded-full blur-3xl opacity-20 animate-pulse"
        style={{ backgroundColor: colors.primary.main }}
      />

      {/* Main Card */}
      <div className="relative z-10 w-full max-w-md">
        {/* Animated glow effect */}
        <div 
          className="absolute -inset-1 bg-gradient-to-r rounded-2xl blur opacity-20 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"
          style={{
            backgroundImage: `linear-gradient(45deg, ${colors.primary.main}, ${colors.secondary.main})`
          }}
        />

        {/* Card Container */}
        <div
          className="relative backdrop-blur-xl border rounded-2xl p-8 shadow-2xl"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderColor: `${colors.primary.main}20`,
          }}
        >
          {/* Header */}
          <div className="mb-8 text-center animate-fadeIn">
            <div
              className="w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4 text-white font-bold text-2xl shadow-lg transform transition-transform hover:scale-110 duration-300"
              style={{
                background: `linear-gradient(135deg, ${colors.primary.main}, ${colors.primary.light})`,
              }}
            >
              <Zap size={32} />
            </div>
            <h1
              className="text-3xl font-bold mb-2 tracking-tight"
              style={{ color: colors.secondary.main }}
            >
              Welcome Back
            </h1>
            <p style={{ color: colors.text.secondary }} className="text-sm">
              Sign in to your AI Fitness Companion account
            </p>
          </div>

          {/* Form */}
          <form onSubmit={form.handleSubmit} className="space-y-5">
            {/* Error Alert */}
            {authError && (
              <div
                className="p-4 rounded-lg text-sm border-l-4 animate-slideIn"
                style={{
                  backgroundColor: '#fee',
                  borderColor: colors.danger,
                  color: colors.danger,
                }}
              >
                <div className="font-semibold">Sign in failed</div>
                <p>{authError}</p>
              </div>
            )}

            {/* Email Field */}
            <div className="relative group">
              <div className="absolute left-0 top-0 h-full w-1 rounded-full transition-all duration-300"
                style={{
                  backgroundColor: form.touched.email && form.errors.email ? colors.danger : colors.primary.main,
                  opacity: form.focused === 'email' ? 1 : 0,
                }}
              />
              <label
                className="block text-sm font-semibold mb-2 transition-colors duration-200"
                style={{
                  color: form.focused === 'email' ? colors.primary.main : colors.text.secondary,
                }}
              >
                <Mail size={16} className="inline mr-2" />
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={form.values.email}
                onChange={form.handleChange}
                onBlur={form.handleBlur}
                onFocus={() => form.setFocused?.('email')}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-lg border-2 transition-all duration-300 focus:outline-none text-sm"
                style={{
                  borderColor: form.touched.email && form.errors.email ? colors.danger : form.focused === 'email' ? colors.primary.main : colors.border.light,
                  backgroundColor: form.focused === 'email' ? colors.background.primary : colors.background.secondary,
                }}
              />
              {form.touched.email && form.errors.email && (
                <p className="text-xs mt-1 animate-slideIn" style={{ color: colors.danger }}>
                  {form.errors.email}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div className="relative group">
              <div className="absolute left-0 top-0 h-full w-1 rounded-full transition-all duration-300"
                style={{
                  backgroundColor: form.touched.password && form.errors.password ? colors.danger : colors.primary.main,
                  opacity: form.focused === 'password' ? 1 : 0,
                }}
              />
              <label
                className="block text-sm font-semibold mb-2 transition-colors duration-200"
                style={{
                  color: form.focused === 'password' ? colors.primary.main : colors.text.secondary,
                }}
              >
                <Lock size={16} className="inline mr-2" />
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.values.password}
                  onChange={form.handleChange}
                  onBlur={form.handleBlur}
                  onFocus={() => form.setFocused?.('password')}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-lg border-2 transition-all duration-300 focus:outline-none text-sm pr-10"
                  style={{
                    borderColor: form.touched.password && form.errors.password ? colors.danger : form.focused === 'password' ? colors.primary.main : colors.border.light,
                    backgroundColor: form.focused === 'password' ? colors.background.primary : colors.background.secondary,
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors duration-200"
                  style={{ color: colors.text.tertiary }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {form.touched.password && form.errors.password && (
                <p className="text-xs mt-1 animate-slideIn" style={{ color: colors.danger }}>
                  {form.errors.password}
                </p>
              )}
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-2 cursor-pointer"
                  style={{
                    borderColor: colors.primary.main,
                    accentColor: colors.primary.main,
                  }}
                />
                <span style={{ color: colors.text.secondary }} className="group-hover:text-black transition-colors">
                  Remember me
                </span>
              </label>
              <Link
                to="/register"
                className="font-medium transition-all duration-200 hover:gap-1 flex items-center"
                style={{ color: colors.primary.main }}
              >
                Need an account? <ArrowRight size={14} className="ml-1" />
              </Link>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-lg font-semibold text-white transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
              style={{
                backgroundColor: colors.primary.main,
              }}
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center" style={{ borderColor: colors.border.light }}>
              <div className="w-full border-t" style={{ borderColor: colors.border.light }} />
            </div>
            <div className="relative flex justify-center text-sm" style={{ backgroundColor: colors.background.primary }}>
              <span style={{ color: colors.text.tertiary }} className="px-2">
                New to AI Fitness?
              </span>
            </div>
          </div>

          {/* Sign Up Link */}
          <Link to="/register">
            <button
              type="button"
              className="w-full py-3 px-4 rounded-lg font-semibold border-2 transition-all duration-300 hover:gap-2 flex items-center justify-center gap-1 group"
              style={{
                borderColor: colors.primary.main,
                color: colors.primary.main,
              }}
            >
              Create an account
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </Link>

          {/* Footer Text */}
          <p className="text-xs text-center mt-6" style={{ color: colors.text.tertiary }}>
            By signing in, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.6s ease-out;
        }

        .animate-slideIn {
          animation: slideIn 0.3s ease-out;
        }

        input:focus {
          box-shadow: 0 0 0 3px rgba(172, 200, 162, 0.1);
        }
      `}</style>
    </div>
  );
};
