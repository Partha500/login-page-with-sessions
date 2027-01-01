const { useState, useEffect } = React;
const e = React.createElement;

function messageFor(status) {
  if (status === 400) return 'Bad request. Check your input.';
  if (status === 401) return 'Please log in.';
  if (status === 403) return 'You are not allowed to do that.';
  if (status === 404) return 'Not found.';
  if (status === 409) return 'Email already registered.';
  if (status >= 500) return 'Server problem. Try again later.';
  return 'Unexpected error.';
}

function App() {
  const [view, setView] = useState('loading'); // 'loading' | 'login' | 'register' | 'profile'
  const [user, setUser] = useState(null);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [alert, setAlert] = useState(null); // { type: 'success' | 'danger', text: string }
  const [submitting, setSubmitting] = useState(false);

  async function checkSession() {
    try {
      const response = await fetch('/profile', { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        setView('profile');
      } else {
        setUser(null);
        setView('login');
      }
    } catch {
      setView('login');
      setAlert({ type: 'danger', text: 'Cannot reach the server.' });
    }
  }

  useEffect(() => {
    checkSession();
  }, []);

  function switchView(nextView) {
    setAlert(null);
    setPassword('');
    setView(nextView);
  }

  async function handleLogin(ev) {
    ev.preventDefault();
    setAlert(null);
    setSubmitting(true);
    try {
      const response = await fetch('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (response.ok) {
        setPassword('');
        await checkSession();
      } else {
        setAlert({ type: 'danger', text: data.error || messageFor(response.status) });
      }
    } catch {
      setAlert({ type: 'danger', text: 'Cannot reach the server.' });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRegister(ev) {
    ev.preventDefault();
    setAlert(null);
    setSubmitting(true);
    try {
      const response = await fetch('/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
      });
      const data = await response.json();
      if (response.ok) {
        setUsername('');
        setPassword('');
        setView('login');
        setAlert({ type: 'success', text: 'Account created! You can log in now.' });
      } else {
        setAlert({ type: 'danger', text: data.error || messageFor(response.status) });
      }
    } catch {
      setAlert({ type: 'danger', text: 'Cannot reach the server.' });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    setAlert(null);
    setSubmitting(true);
    try {
      const response = await fetch('/logout', {
        method: 'POST',
        credentials: 'include'
      });
      if (response.ok) {
        setUser(null);
        setEmail('');
        setPassword('');
        setView('login');
        setAlert({ type: 'success', text: 'Logged out successfully.' });
      } else {
        setAlert({ type: 'danger', text: messageFor(response.status) });
      }
    } catch {
      setAlert({ type: 'danger', text: 'Cannot reach the server.' });
    } finally {
      setSubmitting(false);
    }
  }

  function renderTabs() {
    return e(
      'ul',
      { className: 'nav nav-pills nav-fill mb-4' },
      e(
        'li',
        { className: 'nav-item' },
        e(
          'button',
          {
            type: 'button',
            className: 'nav-link' + (view === 'login' ? ' active' : ''),
            onClick: () => switchView('login')
          },
          'Login'
        )
      ),
      e(
        'li',
        { className: 'nav-item' },
        e(
          'button',
          {
            type: 'button',
            className: 'nav-link' + (view === 'register' ? ' active' : ''),
            onClick: () => switchView('register')
          },
          'Register'
        )
      )
    );
  }

  function renderAlert() {
    if (!alert) return null;
    return e(
      'div',
      { className: 'alert alert-' + alert.type + ' py-2 small', role: 'alert' },
      alert.text
    );
  }

  let body;

  if (view === 'loading') {
    body = e(
      'div',
      { className: 'text-center py-4 text-muted' },
      e('div', { className: 'spinner-border spinner-border-sm me-2', role: 'status' }),
      'Loading...'
    );
  } else if (view === 'profile' && user) {
    body = e(
      'div',
      null,
      e('h4', { className: 'card-title text-center mb-1' }, 'My Profile'),
      e('p', { className: 'text-center text-muted small mb-4' }, 'Active session authenticated'),
      renderAlert(),
      e(
        'ul',
        { className: 'list-group list-group-flush mb-4 border rounded' },
        e(
          'li',
          { className: 'list-group-item d-flex justify-content-between' },
          e('span', { className: 'text-muted' }, 'Username'),
          e('strong', null, user.username)
        ),
        e(
          'li',
          { className: 'list-group-item d-flex justify-content-between' },
          e('span', { className: 'text-muted' }, 'Email'),
          e('span', null, user.email)
        ),
        e(
          'li',
          { className: 'list-group-item d-flex justify-content-between' },
          e('span', { className: 'text-muted' }, 'Joined'),
          e('span', null, user.created_at)
        )
      ),
      e(
        'button',
        {
          type: 'button',
          className: 'btn btn-outline-danger w-100',
          disabled: submitting,
          onClick: handleLogout
        },
        submitting ? 'Logging out...' : 'Logout'
      )
    );
  } else if (view === 'register') {
    body = e(
      'div',
      null,
      e('h4', { className: 'card-title text-center mb-1' }, 'Create Account'),
      e('p', { className: 'text-center text-muted small mb-3' }, 'Session auth with Node.js & SQLite'),
      renderTabs(),
      renderAlert(),
      e(
        'form',
        { onSubmit: handleRegister },
        e(
          'div',
          { className: 'mb-3' },
          e('label', { className: 'form-label small fw-semibold', htmlFor: 'reg-username' }, 'Username'),
          e('input', {
            id: 'reg-username',
            type: 'text',
            className: 'form-control',
            placeholder: 'Enter username',
            value: username,
            onChange: (ev) => setUsername(ev.target.value),
            required: true
          })
        ),
        e(
          'div',
          { className: 'mb-3' },
          e('label', { className: 'form-label small fw-semibold', htmlFor: 'reg-email' }, 'Email'),
          e('input', {
            id: 'reg-email',
            type: 'email',
            className: 'form-control',
            placeholder: 'you@example.com',
            value: email,
            onChange: (ev) => setEmail(ev.target.value),
            required: true
          })
        ),
        e(
          'div',
          { className: 'mb-3' },
          e('label', { className: 'form-label small fw-semibold', htmlFor: 'reg-password' }, 'Password'),
          e('input', {
            id: 'reg-password',
            type: 'password',
            className: 'form-control',
            placeholder: 'At least 6 characters',
            minLength: 6,
            value: password,
            onChange: (ev) => setPassword(ev.target.value),
            required: true
          })
        ),
        e(
          'button',
          {
            type: 'submit',
            className: 'btn btn-primary w-100',
            disabled: submitting
          },
          submitting ? 'Creating account...' : 'Register'
        )
      )
    );
  } else {
    body = e(
      'div',
      null,
      e('h4', { className: 'card-title text-center mb-1' }, 'Welcome Back'),
      e('p', { className: 'text-center text-muted small mb-3' }, 'Session auth with Node.js & SQLite'),
      renderTabs(),
      renderAlert(),
      e(
        'form',
        { onSubmit: handleLogin },
        e(
          'div',
          { className: 'mb-3' },
          e('label', { className: 'form-label small fw-semibold', htmlFor: 'login-email' }, 'Email'),
          e('input', {
            id: 'login-email',
            type: 'email',
            className: 'form-control',
            placeholder: 'you@example.com',
            value: email,
            onChange: (ev) => setEmail(ev.target.value),
            required: true
          })
        ),
        e(
          'div',
          { className: 'mb-3' },
          e('label', { className: 'form-label small fw-semibold', htmlFor: 'login-password' }, 'Password'),
          e('input', {
            id: 'login-password',
            type: 'password',
            className: 'form-control',
            placeholder: 'Enter password',
            value: password,
            onChange: (ev) => setPassword(ev.target.value),
            required: true
          })
        ),
        e(
          'button',
          {
            type: 'submit',
            className: 'btn btn-primary w-100',
            disabled: submitting
          },
          submitting ? 'Logging in...' : 'Login'
        )
      )
    );
  }

  return e(
    'div',
    { className: 'container d-flex align-items-center justify-content-center min-vh-100 py-4' },
    e(
      'div',
      { className: 'card shadow-sm border-0 auth-card' },
      e('div', { className: 'card-body p-4' }, body)
    )
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(e(App));
