import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { CloudShapes, FloatingHearts, FloatingStars, FamilyIllustration } from './DecorativeElements';

export function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { signIn, signUp } = useAuth();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await signIn(email, password);
      } else {
        if (!fullName.trim()) {
          throw new Error('Please enter your full name');
        }
        await signUp(email, password, fullName);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-warm-gradient flex items-center justify-center p-4 relative overflow-hidden">
      <CloudShapes />
      <FloatingHearts />
      <FloatingStars />

      <div className="max-w-6xl w-full grid md:grid-cols-2 gap-8 items-center z-10">
        <div className="hidden md:block">
          <FamilyIllustration />
          <h2 className="text-3xl font-bold text-center mt-6 text-warm-pink-700">
            Bringing Families Together
          </h2>
          <p className="text-center mt-2 text-warm-orange-600 text-lg">
            Share moments, stay connected, celebrate life
          </p>
        </div>

        <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 w-full">
          <div className="flex items-center justify-center mb-6">
            <svg className="w-16 h-16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="warm-gradient-heart" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f78bb8" />
                  <stop offset="50%" stopColor="#ff9654" />
                  <stop offset="100%" stopColor="#7dd3fc" />
                </linearGradient>
              </defs>
              <path
                d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                fill="url(#warm-gradient-heart)"
                stroke="url(#warm-gradient-heart)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <h1 className="text-4xl font-bold text-center bg-gradient-to-r from-warm-pink-600 via-warm-orange-500 to-warm-blue-500 bg-clip-text text-transparent mb-2">
            MyFamily
          </h1>
          <p className="text-center mb-8 text-warm-orange-700 font-medium">
            Stay connected with your loved ones
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-warm-pink-700 mb-1">
                  Full Name
                </label>
                <input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-warm-pink-200 rounded-xl focus:ring-2 focus:ring-warm-orange-400 focus:border-warm-orange-400 outline-none transition"
                  placeholder="Enter your full name"
                  required={!isLogin}
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-warm-pink-700 mb-1">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border-2 border-warm-pink-200 rounded-xl focus:ring-2 focus:ring-warm-orange-400 focus:border-warm-orange-400 outline-none transition"
                placeholder="Enter your email"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-warm-pink-700 mb-1">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border-2 border-warm-pink-200 rounded-xl focus:ring-2 focus:ring-warm-orange-400 focus:border-warm-orange-400 outline-none transition"
                placeholder="Enter your password"
                required
                minLength={6}
              />
            </div>

            {error && (
              <div className="bg-warm-pink-50 border-2 border-warm-pink-300 text-warm-pink-800 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-warm-pink-500 via-warm-orange-500 to-warm-blue-500 hover:from-warm-pink-600 hover:via-warm-orange-600 hover:to-warm-blue-600 text-white font-semibold py-3 rounded-xl transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Sign Up'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
              }}
              className="text-sm font-medium hover:opacity-80 transition text-warm-orange-600"
            >
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
