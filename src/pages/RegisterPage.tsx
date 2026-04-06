import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm, useAuth } from '../hooks';
import { registerSchema, RegisterFormData } from '../utils/validation';
import { colors } from '../styles/colors';
import { User, Mail, Lock, ArrowRight, ChevronLeft, Zap, Activity, Target } from 'lucide-react';

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { register, user, error: authError } = useAuth();
  const [step, setStep] = useState<'account' | 'profile'>('account');
  const [isLoading, setIsLoading] = useState(false);
  const [accountStepError, setAccountStepError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const form = useForm<RegisterFormData>(
    {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      age: 25,
      height: 170,
      weight: 70,
      gender: 'male',
      activityLevel: 'moderate',
      goal: 'general_fitness',
    },
    async (values) => {
      setIsLoading(true);
      try {
        await register(values);
        navigate('/onboarding');
      } finally {
        setIsLoading(false);
      }
    },
    registerSchema
  );

  const handleNextStep = () => {
    setAccountStepError(null);

    let hasError = false;
    const name = String(form.values.name || '').trim();
    const email = String(form.values.email || '').trim();
    const password = String(form.values.password || '');
    const confirmPassword = String(form.values.confirmPassword || '');

    if (name.length < 2) {
      form.setFieldError('name', 'Name must be at least 2 characters');
      hasError = true;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      form.setFieldError('email', 'Invalid email address');
      hasError = true;
    }

    if (password.length < 8) {
      form.setFieldError('password', 'Password must be at least 8 characters');
      hasError = true;
    }

    if (confirmPassword !== password) {
      form.setFieldError('confirmPassword', 'Passwords do not match');
      hasError = true;
    }

    if (hasError) {
      setAccountStepError('Complete valid account details before continuing.');
      return;
    }

    setStep('profile');
  };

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
          {/* Progress Indicator */}
          <div className="mb-6 flex gap-2">
            {['account', 'profile'].map((s) => (
              <div
                key={s}
                className="flex-1 h-1 rounded-full transition-all duration-300"
                style={{
                  backgroundColor: step === s || (step === 'profile' && s === 'account') ? colors.primary.main : colors.border.light,
                }}
              />
            ))}
          </div>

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
              {step === 'account' ? 'Create Account' : 'Profile Setup'}
            </h1>
            <p style={{ color: colors.text.secondary }} className="text-sm">
              {step === 'account'
                ? 'Set up your login credentials'
                : 'Tell us about yourself for personalized workouts'}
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
                <div className="font-semibold">Registration failed</div>
                <p>{authError}</p>
              </div>
            )}

            {accountStepError && step === 'account' && (
              <div
                className="p-4 rounded-lg text-sm border-l-4 animate-slideIn"
                style={{
                  backgroundColor: '#fff7ed',
                  borderColor: colors.warning,
                  color: colors.secondary.main,
                }}
              >
                <div className="font-semibold">Check your account details</div>
                <p>{accountStepError}</p>
              </div>
            )}

            {form.submitError && step === 'profile' && (
              <div
                className="p-4 rounded-lg text-sm border-l-4 animate-slideIn"
                style={{
                  backgroundColor: '#fff7ed',
                  borderColor: colors.warning,
                  color: colors.secondary.main,
                }}
              >
                <div className="font-semibold">Could not create account</div>
                <p>{form.submitError}</p>
              </div>
            )}

            {step === 'account' ? (
              <>
                {/* Full Name */}
                <div className="relative group">
                  <div className="absolute left-0 top-0 h-full w-1 rounded-full transition-all duration-300"
                    style={{
                      backgroundColor: form.touched.name && form.errors.name ? colors.danger : colors.primary.main,
                      opacity: form.focused === 'name' ? 1 : 0,
                    }}
                  />
                  <label
                    className="block text-sm font-semibold mb-2 transition-colors duration-200"
                    style={{
                      color: form.focused === 'name' ? colors.primary.main : colors.text.secondary,
                    }}
                  >
                    <User size={16} className="inline mr-2" />
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.values.name}
                    onChange={form.handleChange}
                    onBlur={form.handleBlur}
                    onFocus={() => form.setFocused?.('name')}
                    placeholder="John Doe"
                    className="w-full px-4 py-3 rounded-lg border-2 transition-all duration-300 focus:outline-none text-sm"
                    style={{
                      borderColor: form.touched.name && form.errors.name ? colors.danger : form.focused === 'name' ? colors.primary.main : colors.border.light,
                      backgroundColor: form.focused === 'name' ? colors.background.primary : colors.background.secondary,
                    }}
                  />
                  {form.touched.name && form.errors.name && (
                    <p className="text-xs mt-1 animate-slideIn" style={{ color: colors.danger }}>
                      {form.errors.name}
                    </p>
                  )}
                </div>

                {/* Email */}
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

                {/* Password */}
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
                  <input
                    type="password"
                    name="password"
                    value={form.values.password}
                    onChange={form.handleChange}
                    onBlur={form.handleBlur}
                    onFocus={() => form.setFocused?.('password')}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 rounded-lg border-2 transition-all duration-300 focus:outline-none text-sm"
                    style={{
                      borderColor: form.touched.password && form.errors.password ? colors.danger : form.focused === 'password' ? colors.primary.main : colors.border.light,
                      backgroundColor: form.focused === 'password' ? colors.background.primary : colors.background.secondary,
                    }}
                  />
                  {form.touched.password && form.errors.password && (
                    <p className="text-xs mt-1 animate-slideIn" style={{ color: colors.danger }}>
                      {form.errors.password}
                    </p>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="relative group">
                  <div className="absolute left-0 top-0 h-full w-1 rounded-full transition-all duration-300"
                    style={{
                      backgroundColor: form.touched.confirmPassword && form.errors.confirmPassword ? colors.danger : colors.primary.main,
                      opacity: form.focused === 'confirmPassword' ? 1 : 0,
                    }}
                  />
                  <label
                    className="block text-sm font-semibold mb-2 transition-colors duration-200"
                    style={{
                      color: form.focused === 'confirmPassword' ? colors.primary.main : colors.text.secondary,
                    }}
                  >
                    <Lock size={16} className="inline mr-2" />
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={form.values.confirmPassword}
                    onChange={form.handleChange}
                    onBlur={form.handleBlur}
                    onFocus={() => form.setFocused?.('confirmPassword')}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 rounded-lg border-2 transition-all duration-300 focus:outline-none text-sm"
                    style={{
                      borderColor: form.touched.confirmPassword && form.errors.confirmPassword ? colors.danger : form.focused === 'confirmPassword' ? colors.primary.main : colors.border.light,
                      backgroundColor: form.focused === 'confirmPassword' ? colors.background.primary : colors.background.secondary,
                    }}
                  />
                  {form.touched.confirmPassword && form.errors.confirmPassword && (
                    <p className="text-xs mt-1 animate-slideIn" style={{ color: colors.danger }}>
                      {form.errors.confirmPassword}
                    </p>
                  )}
                </div>

                {/* Next Button */}
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="w-full py-3 px-4 rounded-lg font-semibold text-white transition-all duration-300 transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2 group"
                  style={{
                    backgroundColor: colors.primary.main,
                  }}
                >
                  Next Step
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </>
            ) : (
              <>
                {/* Age & Gender */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: colors.text.secondary }}>
                      Age
                    </label>
                    <input
                      type="number"
                      name="age"
                      value={form.values.age}
                      onChange={form.handleChange}
                      onBlur={form.handleBlur}
                      className="w-full px-4 py-3 rounded-lg border-2 transition-all duration-300 focus:outline-none text-sm"
                      style={{
                        borderColor: colors.border.light,
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: colors.text.secondary }}>
                      Gender
                    </label>
                    <select
                      name="gender"
                      value={form.values.gender}
                      onChange={form.handleChange}
                      onBlur={form.handleBlur}
                      className="w-full px-4 py-3 rounded-lg border-2 transition-all duration-300 focus:outline-none text-sm"
                      style={{
                        borderColor: colors.border.light,
                      }}
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Height & Weight */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: colors.text.secondary }}>
                      Height (cm)
                    </label>
                    <input
                      type="number"
                      name="height"
                      value={form.values.height}
                      onChange={form.handleChange}
                      onBlur={form.handleBlur}
                      className="w-full px-4 py-3 rounded-lg border-2 transition-all duration-300 focus:outline-none text-sm"
                      style={{
                        borderColor: colors.border.light,
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: colors.text.secondary }}>
                      Current Weight (kg)
                    </label>
                    <input
                      type="number"
                      name="weight"
                      value={form.values.weight}
                      onChange={form.handleChange}
                      onBlur={form.handleBlur}
                      className="w-full px-4 py-3 rounded-lg border-2 transition-all duration-300 focus:outline-none text-sm"
                      style={{
                        borderColor: colors.border.light,
                      }}
                    />
                  </div>
                </div>

                {/* Activity Level */}
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: colors.text.secondary }}>
                    <Activity size={16} className="inline mr-2" />
                    Activity Level
                  </label>
                  <select
                    name="activityLevel"
                    value={form.values.activityLevel}
                    onChange={form.handleChange}
                    onBlur={form.handleBlur}
                    className="w-full px-4 py-3 rounded-lg border-2 transition-all duration-300 focus:outline-none text-sm"
                    style={{
                      borderColor: colors.border.light,
                    }}
                  >
                    <option value="sedentary">Sedentary</option>
                    <option value="light">Lightly Active</option>
                    <option value="moderate">Moderately Active</option>
                    <option value="very_active">Very Active</option>
                    <option value="extremely_active">Extremely Active</option>
                  </select>
                </div>

                {/* Fitness Goal */}
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: colors.text.secondary }}>
                    <Target size={16} className="inline mr-2" />
                    Fitness Goal
                  </label>
                  <select
                    name="goal"
                    value={form.values.goal}
                    onChange={form.handleChange}
                    onBlur={form.handleBlur}
                    className="w-full px-4 py-3 rounded-lg border-2 transition-all duration-300 focus:outline-none text-sm"
                    style={{
                      borderColor: colors.border.light,
                    }}
                  >
                    <option value="weight_loss">Lose Weight</option>
                    <option value="muscle_gain">Bulk / Gain Muscle</option>
                    <option value="general_fitness">General Fitness</option>
                  </select>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setStep('account')}
                    className="flex-1 py-3 px-4 rounded-lg font-semibold border-2 transition-all duration-300 flex items-center justify-center gap-2"
                    style={{
                      borderColor: colors.primary.main,
                      color: colors.primary.main,
                    }}
                  >
                    <ChevronLeft size={18} />
                    Back
                  </button>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 py-3 px-4 rounded-lg font-semibold text-white transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
                    style={{
                      backgroundColor: colors.primary.main,
                    }}
                  >
                    {isLoading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        Create Account
                        <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </form>

          {/* Sign In Link */}
          {step === 'account' && (
            <>
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t" style={{ borderColor: colors.border.light }} />
                </div>
                <div className="relative flex justify-center text-sm" style={{ backgroundColor: colors.background.primary }}>
                  <span style={{ color: colors.text.tertiary }} className="px-2">
                    Already registered?
                  </span>
                </div>
              </div>

              <Link to="/login">
                <button
                  type="button"
                  className="w-full py-3 px-4 rounded-lg font-semibold border-2 transition-all duration-300 hover:gap-2 flex items-center justify-center gap-1 group"
                  style={{
                    borderColor: colors.primary.main,
                    color: colors.primary.main,
                  }}
                >
                  Sign In Instead
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </Link>
            </>
          )}

          {/* Footer Text */}
          <p className="text-xs text-center mt-6" style={{ color: colors.text.tertiary }}>
            By registering, you agree to our Terms of Service and Privacy Policy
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

        input:focus, select:focus {
          box-shadow: 0 0 0 3px rgba(172, 200, 162, 0.1);
        }
      `}</style>
    </div>
  );
};
