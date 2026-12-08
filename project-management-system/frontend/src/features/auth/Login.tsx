import { useState, type FormEvent } from 'react';

import {
  Navigate,
  useLocation,
  useNavigate
} from 'react-router-dom';

import { useAuth } from './context/AuthContext';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const {
    login,
    isAuthenticated,
    isInitializing
  } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const routeState = location.state as {
    from?: {
      pathname?: string;
    };
  } | null;

  const from = routeState?.from?.pathname ?? '/dashboard';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setLoading(true);
      setError('');

      await login(email, password);

      navigate(from, { replace: true });
    } catch {
      setError('Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (isInitializing) {
    return <p>Checking your session...</p>;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <form onSubmit={handleSubmit} className="login-form">
      <h2>Welcome Back</h2>
      <p>Sign in to continue to your workspace.</p>

      {error && (
        <p className="api-error" role="alert">
          {error}
        </p>
      )}

      <label htmlFor="email">Email</label>

      <input
        id="email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Enter your email"
        required
      />

      <label htmlFor="password">Password</label>

      <input
        id="password"
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        placeholder="Enter your password"
        required
      />

      <button type="submit" disabled={loading}>
        {loading ? 'Signing in...' : 'Login'}
      </button>
    </form>
  );
}

export default Login;