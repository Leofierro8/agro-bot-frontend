import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sprout, Brain, Droplets, Sun, TrendingUp, MapPin, Users, Zap, LogOut, User, ChevronRight, Shield, Award, Clock, Newspaper, Star, ArrowRight, Leaf, Globe, BarChart3, CloudRain, Smartphone, MessageSquare } from 'lucide-react';
import {
  obtenerClimaCiudad,
  obtenerRecomendacionesAgricolas,
  formatearTemperatura,
  formatearViento,
  formatearPrecipitacion
} from './clima';

const Inicio = ({ user: propUser, onLogout }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(propUser);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [clima, setClima] = useState(null);
  const [recomendaciones, setRecomendaciones] = useState([]);
  const [ciudadSeleccionada, setCiudadSeleccionada] = useState('Quito');

  const testimonials = [
    {
      name: "Carlos Mendoza",
      location: "Ibarra, Imbabura",
      quote: "Gracias a este sistema, aumenté mi producción de quinua en un 40%. Las recomendaciones son muy precisas.",
      rating: 5,
      crop: "Quinua"
    },
    {
      name: "María González",
      location: "Ambato, Tungurahua",
      quote: "El monitoreo climático me ayudó a proteger mis cultivos de tomate durante la última temporada de lluvias.",
      rating: 5,
      crop: "Tomate"
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (propUser) {
      setUser(propUser);
    }
  }, [propUser]);

  useEffect(() => {
    const fetchClima = async () => {
      const resultado = await obtenerClimaCiudad(ciudadSeleccionada);
      if (resultado.success) {
        setClima(resultado.data);
        setRecomendaciones(obtenerRecomendacionesAgricolas(resultado.data));
      }
    };
    fetchClima();
  }, [ciudadSeleccionada]);

  const handleStartChat = () => {
    if (!user) {
      alert('Por favor, inicia sesión primero');
      navigate('/login');
      return;
    }
    navigate('/chat');
  };

  const handleLogin = () => {
    navigate('/login');
  };

  const handleRegister = () => {
    navigate('/register');
  };

  const handleNews = () => {
    navigate('/noticias');
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    console.log('Token eliminado:', localStorage.getItem('authToken'));
    onLogout();
    window.location.reload();
    navigate('/');
  };

  const backgroundPattern = "data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23059669' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E";

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-blue-50">
      {/* Enhanced Header */}
      <div className="relative bg-white/80 backdrop-blur-sm shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-full p-2">
                <Sprout className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                  AgroBot Ecuador
                </h1>
                <p className="text-sm text-gray-600">Tecnología para el Campo</p>
              </div>
            </div>
            {/* Navigation */}
            <div className="hidden md:flex items-center gap-6">
              <button
                onClick={handleNews}
                className="flex items-center gap-2 text-gray-700 hover:text-green-600 transition-colors font-medium hover:scale-105 transform"
              >
                <Newspaper className="w-5 h-5" />
                Noticias Agrícolas
              </button>
              <div className="w-px h-6 bg-gray-300"></div>
              {user ? (
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3 bg-green-50 rounded-full px-4 py-2">
                    <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                      <User className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {user.usuario?.name || user.user?.name || user.name || user.nombre || user.email}
                      </p>
                      <p className="text-xs text-gray-600">Agricultor</p>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-full transition-all hover:scale-105 transform"
                  >
                    <LogOut className="w-4 h-4" />
                    Salir
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleLogin}
                    className="text-green-600 hover:text-green-700 font-medium transition-all hover:scale-105 transform"
                  >
                    Iniciar Sesión
                  </button>
                  <button
                    onClick={handleRegister}
                    className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-medium px-6 py-2 rounded-full transition-all hover:scale-105 transform"
                  >
                    Registrarse
                  </button>
                </div>
              )}
            </div>
            {/* Mobile menu button */}
            <div className="md:hidden">
              <button className="p-2 rounded-full bg-green-100 text-green-600">
                <User className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Weather Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-white rounded-3xl p-8 shadow-xl">
          <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">Clima Actual</h2>
          <div className="flex flex-col md:flex-row justify-between items-center mb-6">
            <div className="flex items-center gap-4 mb-4 md:mb-0">
              <select
                value={ciudadSeleccionada}
                onChange={(e) => setCiudadSeleccionada(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="Quito">Quito</option>
                <option value="Guayaquil">Guayaquil</option>
                <option value="Cuenca">Cuenca</option>
                <option value="Ambato">Ambato</option>
                <option value="Riobamba">Riobamba</option>
                <option value="Loja">Loja</option>
                <option value="Ibarra">Ibarra</option>
                <option value="Latacunga">Latacunga</option>
                <option value="Tulcán">Tulcán</option>
                <option value="Guaranda">Guaranda</option>
                <option value="Azogues">Azogues</option>
                <option value="Macas">Macas</option>
                <option value="Zamora">Zamora</option>
                <option value="Manta">Manta</option>
                <option value="Machala">Machala</option>
                <option value="Portoviejo">Portoviejo</option>
                <option value="Esmeraldas">Esmeraldas</option>
                <option value="Milagro">Milagro</option>
                <option value="Babahoyo">Babahoyo</option>
                <option value="Quevedo">Quevedo</option>
                <option value="La Libertad">La Libertad</option>
                <option value="Salinas">Salinas</option>
                <option value="Bahía de Caráquez">Bahía de Caráquez</option>
                <option value="Santa Rosa">Santa Rosa</option>
                <option value="Puyo">Puyo</option>
                <option value="Tena">Tena</option>
                <option value="Nueva Loja">Nueva Loja</option>
                <option value="Orellana">Orellana</option>
                <option value="Gualaquiza">Gualaquiza</option>
                <option value="Yantzaza">Yantzaza</option>
                <option value="Shushufindi">Shushufindi</option>
                <option value="Coca">Coca</option>
                <option value="Shell">Shell</option>
                <option value="Puerto Ayora">Puerto Ayora</option>
                <option value="Puerto Baquerizo Moreno">Puerto Baquerizo Moreno</option>
                <option value="Puerto Villamil">Puerto Villamil</option>
              </select>
            </div>
            {clima && (
              <div className="flex flex-col items-center md:items-end text-center md:text-right">
                <h3 className="text-2xl font-bold text-gray-900">{clima.ciudad}</h3>
                <p className="text-gray-600">{new Date(clima.actual.fecha).toLocaleString('es-EC')}</p>
              </div>
            )}
          </div>
          {clima && (
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-lg">Temperatura</p>
                    <p className="text-4xl font-bold">{formatearTemperatura(clima.actual.temperatura)}</p>
                  </div>
                  <div className="text-6xl">{clima.actual.iconoClima}</div>
                </div>
                <p className="mt-4 text-lg">{clima.actual.descripcionClima}</p>
              </div>
              <div className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-2xl p-6">
                <p className="text-lg">Viento</p>
                <p className="text-4xl font-bold mt-2">{formatearViento(clima.actual.velocidadViento)}</p>
                <p className="mt-4 text-lg">Dirección: {clima.actual.direccionViento}°</p>
              </div>
              <div className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-2xl p-6">
                <p className="text-lg">Precipitación</p>
                <p className="text-4xl font-bold mt-2">{formatearPrecipitacion(clima.pronostico7Dias[0].precipitacion)}</p>
              </div>
            </div>
          )}
          {recomendaciones.length > 0 && (
            <div className="mt-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Recomendaciones Agrícolas</h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {recomendaciones.map((recomendacion, index) => (
                  <div key={index} className={`p-4 rounded-xl ${recomendacion.nivel === 'alerta' ? 'bg-red-100 border-l-4 border-red-500' : recomendacion.nivel === 'precaucion' ? 'bg-yellow-100 border-l-4 border-yellow-500' : 'bg-green-100 border-l-4 border-green-500'}`}>
                    <div className="flex items-start gap-3">
                      <div className="text-2xl">{recomendacion.icono}</div>
                      <div>
                        <h4 className="font-bold text-lg">{recomendacion.titulo}</h4>
                        <p className="text-gray-700">{recomendacion.mensaje}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Enhanced Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-green-600/20 to-emerald-600/20"></div>
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `url("${backgroundPattern}")`,
            backgroundSize: '60px 60px',
            backgroundRepeat: 'repeat'
          }}
        ></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <div className="flex justify-center mb-8">
              <div className="relative">
                <div className="absolute inset-0 bg-green-500 rounded-full opacity-30 animate-pulse"></div>
                <div className="absolute inset-0 bg-emerald-500 rounded-full opacity-20 animate-pulse delay-300"></div>
                <div className="relative bg-white rounded-full p-8 shadow-2xl">
                  <Brain className="w-20 h-20 text-green-600" />
                </div>
              </div>
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-gray-900 mb-6">
              <span className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Inteligencia Artificial
              </span>
              <br />
              <span className="text-gray-800">para la Agricultura</span>
              <br />
              <span className="text-2xl md:text-3xl lg:text-4xl font-medium text-gray-600">
                🇪🇨 Ecuatoriana
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-4xl mx-auto leading-relaxed">
              Revoluciona tu producción agrícola con tecnología de vanguardia.
              <br />
              <span className="text-green-600 font-semibold">Datos Climáticos Avanzados</span>
            </p>
            <div className="flex flex-col lg:flex-row gap-6 justify-center items-center mb-12">
              {user ? (
                <button
                  onClick={handleStartChat}
                  className="group relative bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-5 px-10 rounded-full text-xl shadow-2xl hover:shadow-3xl transform hover:-translate-y-2 transition-all duration-300 active:scale-95"
                >
                  <span className="flex items-center gap-3">
                    <MessageSquare className="w-6 h-6" />
                    Comenzar Consulta AI
                    <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                  </span>
                </button>
              ) : (
                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={handleLogin}
                    className="group relative bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-5 px-10 rounded-full text-xl shadow-2xl hover:shadow-3xl transform hover:-translate-y-2 transition-all duration-300 active:scale-95"
                  >
                    <span className="flex items-center gap-3">
                      <User className="w-6 h-6" />
                      Iniciar Sesión
                    </span>
                  </button>
                  <button
                    onClick={handleRegister}
                    className="group relative bg-white hover:bg-gray-50 text-green-600 font-bold py-5 px-10 rounded-full text-xl shadow-2xl hover:shadow-3xl transform hover:-translate-y-2 transition-all duration-300 border-3 border-green-600 active:scale-95"
                  >
                    <span className="flex items-center gap-3">
                      <Sprout className="w-6 h-6" />
                      Registrarse Gratis
                    </span>
                  </button>
                </div>
              )}
              <button
                onClick={handleNews}
                className="group relative bg-blue-600 hover:bg-blue-700 text-white font-bold py-5 px-10 rounded-full text-xl shadow-2xl hover:shadow-3xl transform hover:-translate-y-2 transition-all duration-300 active:scale-95"
              >
                <span className="flex items-center gap-3">
                  <Newspaper className="w-6 h-6" />
                  Noticias Agrícolas
                  <Globe className="w-6 h-6 group-hover:rotate-12 transition-transform" />
                </span>
              </button>
            </div>
            {/* Trust Indicators */}
            <div className="flex flex-wrap justify-center items-center gap-8 text-gray-600">
              <div className="flex items-center gap-2">
                <Shield className="w-6 h-6 text-green-600" />
                <span className="font-medium">100% Seguro</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-6 h-6 text-yellow-500" />
                <span className="font-medium">Tecnología Premiada</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-6 h-6 text-blue-600" />
                <span className="font-medium">+100 Agricultores</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-6 h-6 text-red-500" />
                <span className="font-medium">Diseñado para Ecuador</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Statistics */}
      <div className="bg-gray-900 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div className="group">
              <div className="text-5xl font-bold text-green-400 mb-2 group-hover:scale-110 transition-transform">24/7</div>
              <div className="text-gray-300 text-lg">Disponibilidad Completa</div>
            </div>
            <div className="group">
              <div className="text-5xl font-bold text-blue-400 mb-2 group-hover:scale-110 transition-transform">95%</div>
              <div className="text-gray-300 text-lg">Precisión en Predicciones</div>
            </div>
            <div className="group">
              <div className="text-5xl font-bold text-yellow-400 mb-2 group-hover:scale-110 transition-transform">+40%</div>
              <div className="text-gray-300 text-lg">Mejora en Rendimiento</div>
            </div>
            <div className="group">
              <div className="text-5xl font-bold text-purple-400 mb-2 group-hover:scale-110 transition-transform">100</div>
              <div className="text-gray-300 text-lg">Agricultores Activos</div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Call to Action */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="relative bg-gradient-to-r from-green-600 to-emerald-600 rounded-3xl shadow-2xl p-16 text-center overflow-hidden">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative">
            <div className="flex justify-center mb-8">
              <div className="bg-white rounded-full p-4">
                <Leaf className="w-16 h-16 text-green-600" />
              </div>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              El Futuro de la Agricultura es Hoy
            </h2>
            <p className="text-xl text-green-100 mb-12 max-w-3xl mx-auto">
              {user ?
                "Tu cuenta está lista. Comienza a usar la inteligencia artificial para optimizar tu producción agrícola" :
                "Únete a miles de agricultores que ya están usando IA para transformar sus cultivos"
              }
            </p>
            <div className="flex flex-col lg:flex-row gap-6 justify-center items-center">
              {user ? (
                <button
                  onClick={handleStartChat}
                  className="group bg-white hover:bg-gray-100 text-green-600 font-bold py-5 px-12 rounded-full text-xl shadow-xl hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300 active:scale-95"
                >
                  <span className="flex items-center gap-3">
                    <Brain className="w-6 h-6" />
                    Comenzar Ahora
                    <Zap className="w-6 h-6 group-hover:animate-pulse" />
                  </span>
                </button>
              ) : (
                <>
                  <button
                    onClick={handleRegister}
                    className="group bg-white hover:bg-gray-100 text-green-600 font-bold py-5 px-12 rounded-full text-xl shadow-xl hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300 active:scale-95"
                  >
                    <span className="flex items-center gap-3">
                      <Sprout className="w-6 h-6" />
                      Registrarse Gratis
                    </span>
                  </button>
                  <button
                    onClick={handleLogin}
                    className="group bg-green-800 hover:bg-green-900 text-white font-bold py-5 px-12 rounded-full text-xl shadow-xl hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300 active:scale-95"
                  >
                    <span className="flex items-center gap-3">
                      <User className="w-6 h-6" />
                      Iniciar Sesión
                    </span>
                  </button>
                </>
              )}
              <button
                onClick={handleNews}
                className="group bg-blue-600 hover:bg-blue-700 text-white font-bold py-5 px-12 rounded-full text-xl shadow-xl hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300 active:scale-95"
              >
                <span className="flex items-center gap-3">
                  <Newspaper className="w-6 h-6" />
                  Ver Noticias
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Inicio;
