import React, { useState } from 'react';
import { supabase, authErrorMessage } from '../lib/supabase';
import Button from './ui/Button';
import Card from './ui/Card';
import { Brain, Mail, Lock, User, Calendar, ArrowLeft } from 'lucide-react';

interface SignUpProps {
  onSuccess: () => void;
  onSwitchToSignIn: () => void;
}

const SignUp: React.FC<SignUpProps> = ({ onSuccess, onSwitchToSignIn }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    age: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [sent, setSent] = useState(false);
  if (sent)
    return (
      <section className="quizbox" role="status">
        <h2>Check your email</h2>
        <p>
          Open the confirmation link sent to {formData.email}. Then return to
          this tab to sign in. If you already confirmed this address, sign in
          directly.
        </p>
        <button onClick={onSwitchToSignIn} className="advance">
          Go to sign in
        </button>
      </section>
    );
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const ageNum = Number(formData.age);
      if (!Number.isInteger(ageNum) || ageNum < 7 || ageNum > 100) {
        setError('Please enter a valid age between 7 and 100');
        return;
      }

      if (formData.password.length < 6) {
        setError('Password must be at least 6 characters long');
        return;
      }

      const name = formData.name.trim();
      if (!name) {
        setError('Enter your name');
        return;
      }
      const { data, error } = await supabase.auth.signUp({
        email: formData.email.trim(),
        password: formData.password,
        options: {
          data: { name, age: ageNum },
          emailRedirectTo: window.location.origin + '/',
        },
      });
      if (error) throw error;
      if (data.session) onSuccess();
      else setSent(true);
    } catch (err: any) {
      setError(authErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div>
        <Card
          variant="elevated"
          className="backdrop-blur-lg bg-white/80 border border-white/20 shadow-2xl"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  <User className="w-4 h-4 inline mr-2 text-teal-600" />
                  Full Name
                </label>
                <input
                  type="text"
                  id="name"
                  maxLength={80}
                  autoComplete="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-3 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all bg-white/50 backdrop-blur-sm"
                  placeholder="Your name"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="age"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  <Calendar className="w-4 h-4 inline mr-2 text-teal-600" />
                  Age
                </label>
                <input
                  type="number"
                  id="age"
                  value={formData.age}
                  onChange={(e) =>
                    setFormData({ ...formData, age: e.target.value })
                  }
                  className="w-full px-3 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all bg-white/50 backdrop-blur-sm"
                  placeholder="Age"
                  min="7"
                  max="100"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                <Mail className="w-4 h-4 inline mr-2 text-teal-600" />
                Email Address
              </label>
              <input
                type="email"
                id="email"
                autoComplete="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all bg-white/50 backdrop-blur-sm"
                placeholder="Enter your email"
                required
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                <Lock className="w-4 h-4 inline mr-2 text-teal-600" />
                Password
              </label>
              <input
                type="password"
                id="password"
                autoComplete="new-password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all bg-white/50 backdrop-blur-sm"
                placeholder="Create a password (min 6 characters)"
                minLength={6}
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Must be at least 6 characters long
              </p>
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-red-600 text-sm font-medium">{error}</p>
              </div>
            )}

            <div className="space-y-4">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                disabled={loading}
                className="bg-gradient-to-r from-teal-600 to-purple-600 hover:from-teal-700 hover:to-purple-700 shadow-lg"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Creating Account...
                  </div>
                ) : (
                  'Create Account'
                )}
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">
                    Already have an account?
                  </span>
                </div>
              </div>

              <Button
                type="button"
                onClick={onSwitchToSignIn}
                variant="secondary"
                fullWidth
                className="border-2 border-teal-200 hover:border-teal-300 bg-gradient-to-r from-teal-50 to-purple-50 flex items-center justify-center"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Sign In Instead
              </Button>
            </div>
          </form>
        </Card>

        <div className="text-center mt-6">
          <p className="text-xs text-gray-600">
            By creating an account, you agree to our Terms of Service and
            Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
