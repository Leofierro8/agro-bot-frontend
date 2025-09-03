// Login.jsx
import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, Sprout, AlertCircle, Loader2, User, Shield } from 'lucide-react';
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from './firebase'; // Asegúrate de que la ruta sea correcta

const Login = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch('https://agro-bot-api.vercel.app/api/usuarios/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        })
      });
      const data = await response.json();
      if (response.ok) {
        const authData = {
          token: data.token,
          sessionId: data.sessionId,
          usuario: data.usuario,
          mensaje: data.mensaje,
          role: data.usuario.role
        };
        const userStorageData = {
          token: data.token,
          sessionId: data.sessionId,
          user: {
            id: data.usuario.id,
            email: data.usuario.email,
            name: data.usuario.name,
            role: data.usuario.role,
            avatar_url: data.usuario.avatar_url,
            created_at: data.usuario.created_at
          }
        };
        localStorage.setItem('token', data.token);
        localStorage.setItem('userData', JSON.stringify(userStorageData));
        const roleMessage = data.usuario.role === 'admin' ? '¡Bienvenido Administrador!' : '¡Bienvenido!';
        alert(`${roleMessage} ${data.usuario.name}`);
        if (onLogin) onLogin(authData);
        console.log('Usuario logueado:', {
          name: data.usuario.name,
          email: data.usuario.email,
          role: data.usuario.role,
          id: data.usuario.id
        });
        window.location.href = '/';
      } else {
        setError(data.mensaje || 'Error al iniciar sesión');
      }
    } catch (err) {
      console.error('Error de conexión:', err);
      setError('Error de conexión. Por favor, intenta nuevamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      // Aquí puedes enviar la información del usuario a tu backend para registrarlo o iniciar sesión
      const response = await fetch('https://agro-bot-api.vercel.app/api/usuarios/login-google', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: user.email,
          name: user.displayName,
          avatar_url: user.photoURL
        })
      });
      const data = await response.json();
      if (response.ok) {
        const authData = {
          token: data.token,
          sessionId: data.sessionId,
          usuario: data.usuario,
          mensaje: data.mensaje,
          role: data.usuario.role
        };
        const userStorageData = {
          token: data.token,
          sessionId: data.sessionId,
          user: {
            id: data.usuario.id,
            email: data.usuario.email,
            name: data.usuario.name,
            role: data.usuario.role,
            avatar_url: data.usuario.avatar_url,
            created_at: data.usuario.created_at
          }
        };
        localStorage.setItem('token', data.token);
        localStorage.setItem('userData', JSON.stringify(userStorageData));
        const roleMessage = data.usuario.role === 'admin' ? '¡Bienvenido Administrador!' : '¡Bienvenido!';
        alert(`${roleMessage} ${data.usuario.name}`);
        if (onLogin) onLogin(authData);
        console.log('Usuario logueado con Google:', {
          name: data.usuario.name,
          email: data.usuario.email,
          role: data.usuario.role,
          id: data.usuario.id
        });
        window.location.href = '/';
      } else {
        setError(data.mensaje || 'Error al iniciar sesión con Google');
      }
    } catch (error) {
      console.error('Error al iniciar sesión con Google:', error);
      setError('Error al iniciar sesión con Google. Por favor, intenta nuevamente.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gradient-to-r from-green-600 to-emerald-600 opacity-5"></div>
      <div className="relative w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-8 py-12 text-center">
            <div className="flex justify-center mb-6">
              <div className="bg-white rounded-full p-4 shadow-lg">
                <Sprout className="w-12 h-12 text-green-600" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Bienvenido de vuelta</h1>
            <p className="text-green-100">Ingresa a tu cuenta para continuar</p>
          </div>
          <div className="px-8 py-8">
            <div className="space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                  <span className="text-red-700 text-sm">{error}</span>
                </div>
              )}
              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Correo Electrónico
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="w-5 h-5 text-gray-400" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    onKeyPress={(e) => e.key === 'Enter' && handleSubmit(e)}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                    placeholder="tu@email.com"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Contraseña
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="w-5 h-5 text-gray-400" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={formData.password}
                    onChange={handleChange}
                    onKeyPress={(e) => e.key === 'Enter' && handleSubmit(e)}
                    className="block w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                    placeholder="Tu contraseña"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5 text-gray-400 hover:text-gray-600 transition-colors" />
                    ) : (
                      <Eye className="w-5 h-5 text-gray-400 hover:text-gray-600 transition-colors" />
                    )}
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-3 px-4 rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:transform-none transition-all duration-300 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Iniciando sesión...
                  </>
                ) : (
                  <>
                    <User className="w-5 h-5" />
                    Iniciar Sesión
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleGoogleLogin}
                className="w-full bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white font-semibold py-3 px-4 rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
                  <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"/>
                </svg>
                Iniciar Sesión con Google
              </button>
            </div>
            <div className="mt-8 text-center">
              <p className="text-gray-600">
                ¿No tienes una cuenta?{' '}
                <a
                  href="/register"
                  className="text-green-600 hover:text-green-700 font-semibold hover:underline transition-colors"
                >
                  Regístrate aquí
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
