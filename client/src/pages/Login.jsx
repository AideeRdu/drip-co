import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const { user, login, register } = useAuth();
  const notify = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/menu';

  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => { document.title = `${mode === 'login' ? 'Log in' : 'Create account'} · Drip Co.`; }, [mode]);

  if (user) {
    return (
      <div className="container narrow center">
        <h1>You're signed in</h1>
        <p>Logged in as <strong>{user.email}</strong>.</p>
        <button className="btn btn-gold" onClick={() => navigate('/menu')}>Go to menu</button>
      </div>
    );
  }

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setFieldErrors({});
    try {
      const u = mode === 'login'
        ? await login(form.email, form.password)
        : await register(form.name, form.email, form.password);
      notify(`Welcome${mode === 'login' ? ' back' : ''}, ${u.name.split(' ')[0]}!`);
      navigate(u.role === 'admin' && from === '/menu' ? '/admin' : from, { replace: true });
    } catch (err) {
      setError(err.message);
      setFieldErrors(err.details || {});
    } finally {
      setBusy(false);
    }
  }

  const fieldProps = (name) => ({
    id: name,
    name,
    value: form[name],
    onChange: update,
    'aria-invalid': Boolean(fieldErrors[name]),
    'aria-describedby': fieldErrors[name] ? `${name}-err` : undefined,
  });

  return (
    <div className="container narrow">
      <form className="panel auth-form" onSubmit={submit} noValidate>
        <img src="/images/logo.png" alt="" className="auth-logo" width="90" height="90" />
        <h1>{mode === 'login' ? 'Already a member?' : 'Create your account'}</h1>

        {mode === 'register' && (
          <div className="field">
            <label htmlFor="name">Name</label>
            <input {...fieldProps('name')} autoComplete="name" required />
            {fieldErrors.name && <p className="field-error" id="name-err">{fieldErrors.name}</p>}
          </div>
        )}
        <div className="field">
          <label htmlFor="email">Email</label>
          <input {...fieldProps('email')} type="email" autoComplete="email" required />
          {fieldErrors.email && <p className="field-error" id="email-err">{fieldErrors.email}</p>}
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            {...fieldProps('password')}
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            minLength={6}
            required
          />
          {fieldErrors.password && <p className="field-error" id="password-err">{fieldErrors.password}</p>}
        </div>

        {error && <p className="alert" role="alert">{error}</p>}

        <button className="btn btn-gold full" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
        </button>

        <p className="center small">
          {mode === 'login' ? 'No account? ' : 'Already have one? '}
          <button
            type="button"
            className="link-btn"
            onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); setFieldErrors({}); }}
          >
            {mode === 'login' ? 'Sign up' : 'Log in'}
          </button>
        </p>

        {mode === 'login' && (
          <details className="demo-creds">
            <summary>Demo accounts</summary>
            <p>Customer: <code>demo@dripco.com</code> / <code>coffee123</code></p>
            <p>Staff: <code>admin@dripco.com</code> / ask the presenter</p>
          </details>
        )}
      </form>
    </div>
  );
}
