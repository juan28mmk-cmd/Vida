import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Sparkles, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { isSupabaseConfigured } from '../services/supabaseClient.js';

const initialForm = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
};

function RegisterPage() {
  const { register, user } = useAuth();
  const [formData, setFormData] = useState(initialForm);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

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

    if (!formData.name.trim() || !formData.email.trim() || !formData.password.trim()) {
      setErrorMessage('Completa nombre, correo y contrasena.');
      return;
    }

    if (formData.password.length < 6) {
      setErrorMessage('La contrasena debe tener al menos 6 caracteres.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Las contrasenas no coinciden.');
      return;
    }

    setIsSubmitting(true);
    const { error } = await register(
      formData.name.trim(),
      formData.email.trim(),
      formData.password,
    );
    setIsSubmitting(false);

    if (error) {
      setErrorMessage(error.message || 'No se pudo crear la cuenta.');
      return;
    }

    navigate('/', { replace: true });
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <div className="brand-mark">
            <Sparkles size={22} aria-hidden="true" />
          </div>
          <div>
            <p className="eyebrow">Nueva cuenta</p>
            <h1>Vida</h1>
          </div>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div>
            <h2>Crear usuario</h2>
            <p>Registra tu cuenta para guardar tus propios datos.</p>
          </div>

          {!isSupabaseConfigured && (
            <p className="auth-error">
              Falta configurar VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.
            </p>
          )}

          <label>
            Nombre
            <input
              autoComplete="name"
              name="name"
              onChange={handleInputChange}
              placeholder="Tu nombre"
              type="text"
              value={formData.name}
            />
          </label>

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
              autoComplete="new-password"
              name="password"
              onChange={handleInputChange}
              placeholder="Minimo 6 caracteres"
              type="password"
              value={formData.password}
            />
          </label>

          <label>
            Confirmar contrasena
            <input
              autoComplete="new-password"
              name="confirmPassword"
              onChange={handleInputChange}
              placeholder="Repite tu contrasena"
              type="password"
              value={formData.confirmPassword}
            />
          </label>

          {errorMessage && <p className="auth-error">{errorMessage}</p>}

          <button className="primary-button" disabled={isSubmitting} type="submit">
            <UserPlus size={18} aria-hidden="true" />
            {isSubmitting ? 'Creando...' : 'Crear cuenta'}
          </button>

          <p className="auth-switch">
            Ya tienes cuenta? <Link to="/login">Iniciar sesion</Link>
          </p>
        </form>
      </section>
    </main>
  );
}

export default RegisterPage;
