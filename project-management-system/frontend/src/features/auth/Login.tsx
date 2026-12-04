import { useState, type FormEvent } from 'react';

import {
  useLocation,
  useNavigate
} from 'react-router-dom';

import { useAuth } from './context/AuthContext';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const { login } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const routeState = location.state as {
    from?: {
      pathname?: string;
    };
  } | null;

  const from = routeState?.from?.pathname ?? '/dashboard';

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!email.trim() || !password.trim()) {
      return;
    }

    // Demo authentication only.
    const demoUser = {
      id: 'user-1',
      name: email.split('@')[0],
      email,
      role: 'Project Manager'
    };

    login(demoUser);

    navigate(from, { replace: true });
  }

  return (
    <form onSubmit={handleSubmit} className="login-form">
      <h2>Welcome Back</h2>
      <p>Sign in to continue to your workspace.</p>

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

      <button type="submit">
        Login
      </button>
    </form>
  );
}

export default Login;