import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { isSupabaseConfigured } from '../services/supabaseClient.js';

const initialForm = {
  email: '',
  password: '',
};

function LoginPage() {
  const { login, user } = useAuth();
  const [formData, setFormData] = useState(initialForm);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const redirectTo = location.state?.from?.pathname || '/';

  if (user) {
    return <Navigate to="/" replace />;
  }

  function handleInputChange(event) {
    const { name, value } = event.target;
    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage('');

    if (!formData.email.trim() || !formData.password.trim()) {
      setErrorMessage('Escribe tu correo y contrasena.');
      return;
    }

    setIsSubmitting(true);
    const { error } = await login(formData.email.trim(), formData.password);
    setIsSubmitting(false);

    if (error) {
      setErrorMessage(error.message || 'No se pudo iniciar sesion.');
      return;
    }

    navigate(redirectTo, { replace: true });
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <div className="brand-mark">
            <Sparkles size={22} aria-hidden="true" />
          </div>
          <div>
            <p className="eyebrow">Bienvenido</p>
            <h1>Vida</h1>
          </div>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div>
            <h2>Iniciar sesion</h2>
            <p>Entra para ver tu dashboard personal.</p>
          </div>

          {!isSupabaseConfigured && (
            <p className="auth-error">
              Falta configurar VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.
            </p>
          )}

          <label>
            Correo
            <input
              autoComplete="email"
              name="email"
              onChange={handleInputChange}
              placeholder="tu@correo.com"
              type="email"
              value={formData.email}
            />
          </label>

          <label>
            Contrasena
            <input
              autoComplete="current-password"
              name="password"
              onChange={handleInputChange}
              placeholder="Tu contrasena"
              type="password"
              value={formData.password}
            />
          </label>

          {errorMessage && <p className="auth-error">{errorMessage}</p>}

          <button className="primary-button" disabled={isSubmitting} type="submit">
            <LogIn size={18} aria-hidden="true" />
            {isSubmitting ? 'Entrando...' : 'Iniciar sesion'}
          </button>

          <p className="auth-switch">
            No tienes cuenta? <Link to="/registro">Crear cuenta</Link>
          </p>
        </form>
      </section>
    </main>
  );
}

export default LoginPage;
