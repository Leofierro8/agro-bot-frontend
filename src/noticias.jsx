import React, { useState, useEffect } from 'react';
import {
  Sprout,
  ArrowLeft,
  Calendar,
  MapPin,
  TrendingUp,
  Newspaper,
  Globe,
  Droplets,
  Sun,
  CloudRain,
  Leaf,
  BarChart3,
  Users,
  Clock,
  ExternalLink,
  Search,
  Filter,
  Star,
  Eye,
  Heart,
  Share2,
  Bookmark,
  RefreshCw,
  Plus,
  Edit,
  Trash2,
  X,
  Upload,
  Save,
  AlertTriangle
} from 'lucide-react';
import NewsModal from './modal_noticias'; // Asegúrate de que la ruta sea correcta

const API_BASE_URL = 'https://agro-bot-api.vercel.app';

const Noticias = ({ onBackToHome }) => {
  const [selectedCategory, setSelectedCategory] = useState('todas');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentNewsIndex, setCurrentNewsIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [noticias, setNoticias] = useState([]);
  const [featuredNews, setFeaturedNews] = useState([]);
  const [totalNoticias, setTotalNoticias] = useState(0);
  const [offset, setOffset] = useState(0);
  const [limit] = useState(9);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingNews, setEditingNews] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const categories = [
    { id: 'todas', name: 'Todas las Noticias', icon: Globe },
    { id: 'cultivos', name: 'Cultivos', icon: Sprout },
    { id: 'clima', name: 'Clima Agrícola', icon: CloudRain },
    { id: 'tecnologia', name: 'Tecnología', icon: BarChart3 },
    { id: 'mercado', name: 'Precios & Mercado', icon: TrendingUp },
    { id: 'sostenibilidad', name: 'Sostenibilidad', icon: Leaf },
    { id: 'ganaderia', name: 'Ganadería', icon: Users }
  ];

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setIsAdmin(payload.role === 'admin');
      } catch (error) {
        console.error('Error al decodificar token:', error);
      }
    }
  }, []);

  useEffect(() => {
    cargarNoticias();
  }, [selectedCategory, offset]);

  useEffect(() => {
    cargarNoticiasDestacadas();
  }, []);

  useEffect(() => {
    if (featuredNews.length > 0) {
      const timer = setInterval(() => {
        setCurrentNewsIndex((prev) => (prev + 1) % featuredNews.length);
      }, 6000);
      return () => clearInterval(timer);
    }
  }, [featuredNews.length]);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  };

  const cargarNoticias = async () => {
    try {
      setLoading(true);
      const category = selectedCategory === 'todas' ? '' : selectedCategory;
      const search = searchTerm.trim();

      let url = `${API_BASE_URL}/api/news?limit=${limit}&offset=${offset}`;
      if (category) url += `&category=${category}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (response.ok) {
        setNoticias(data.noticias);
        setTotalNoticias(data.total);
        setError('');
      } else {
        setError(data.error || 'Error al cargar noticias');
      }
    } catch (error) {
      console.error('Error al cargar noticias:', error);
      setError('Error de conexión al cargar noticias');
    } finally {
      setLoading(false);
    }
  };

  const cargarNoticiasDestacadas = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/news?trending=true&limit=3`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (response.ok && data.noticias.length > 0) {
        setFeaturedNews(data.noticias);
      }
    } catch (error) {
      console.error('Error al cargar noticias destacadas:', error);
    }
  };

  const handleBackToHome = () => {
    if (onBackToHome) {
      onBackToHome();
    } else {
      window.location.href = '/';
    }
  };

  const handleRefresh = () => {
    setOffset(0);
    cargarNoticias();
    cargarNoticiasDestacadas();
  };

  const handleSearch = () => {
    setOffset(0);
    cargarNoticias();
  };

  const handleCategoryChange = (categoryId) => {
    setSelectedCategory(categoryId);
    setOffset(0);
  };

  const loadMoreNews = () => {
    setOffset(prevOffset => prevOffset + limit);
  };

  const handleLike = async (newsId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/news/${newsId}/like`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        cargarNoticias();
        if (featuredNews.some(news => news.id === newsId)) {
          cargarNoticiasDestacadas();
        }
      }
    } catch (error) {
      console.error('Error al dar like:', error);
    }
  };

  const handleCreateNews = () => {
    setEditingNews({
      title: '',
      summary: '',
      content: '',
      category: 'cultivos',
      location: '',
      author: '',
      read_time: '',
      trending: false
    });
    setShowCreateModal(true);
  };

  const handleEditNews = (news) => {
    setEditingNews(news);
    setShowEditModal(true);
  };

  const handleDeleteNews = async (newsId) => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta noticia?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/news/${newsId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      if (response.ok) {
        setSuccess('Noticia eliminada exitosamente');
        cargarNoticias();
        cargarNoticiasDestacadas();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        const data = await response.json();
        setError(data.error || 'Error al eliminar noticia');
        setTimeout(() => setError(''), 3000);
      }
    } catch (error) {
      console.error('Error al eliminar noticia:', error);
      setError('Error de conexión al eliminar noticia');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleSaveNews = async (formData) => {
    try {
      setLoading(true);
      console.log('Guardando noticia...');
      
      const isEditing = editingNews && editingNews.id;
      const url = isEditing
        ? `${API_BASE_URL}/api/news/${editingNews.id}`
        : `${API_BASE_URL}/api/news`;
      const method = isEditing ? 'PUT' : 'POST';

      const token = localStorage.getItem('token');
      
      // Log para debug
      console.log('URL:', url);
      console.log('Method:', method);
      console.log('Token existe:', !!token);

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`
          // NO incluir Content-Type cuando se envía FormData
        },
        body: formData
      });

      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch (e) {
          errorData = { error: `Error ${response.status}: ${errorText}` };
        }
        
        throw new Error(errorData.error || `Error ${response.status}`);
      }

      const responseData = await response.json();
      console.log('Success response:', responseData);

      setSuccess(isEditing ? 'Noticia actualizada exitosamente' : 'Noticia creada exitosamente');
      setShowCreateModal(false);
      setShowEditModal(false);
      setEditingNews(null);
      cargarNoticias();
      cargarNoticiasDestacadas();
      
      // Limpiar mensaje de éxito después de 3 segundos
      setTimeout(() => setSuccess(''), 3000);

    } catch (error) {
      console.error('Error al guardar noticia:', error);
      setError(error.message || 'Error desconocido al guardar');
      setTimeout(() => setError(''), 5000);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES');
  };

  const backgroundPattern = "data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23059669' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E";

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-blue-50">
      {error && (
        <div className="fixed top-4 right-4 z-50 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg shadow-lg">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            {error}
          </div>
        </div>
      )}

      {success && (
        <div className="fixed top-4 right-4 z-50 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg shadow-lg">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5" />
            {success}
          </div>
        </div>
      )}

      <div className="relative bg-white/80 backdrop-blur-sm shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <button
              onClick={handleBackToHome}
              className="flex items-center gap-3 text-gray-700 hover:text-green-600 transition-all font-medium hover:scale-105 transform bg-green-50 hover:bg-green-100 px-4 py-2 rounded-full"
            >
              <ArrowLeft className="w-5 h-5" />
              Volver al Inicio
            </button>

            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-full p-2">
                <Newspaper className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                  Noticias Agrícolas Ecuador
                </h1>
                <p className="text-sm text-gray-600">Información del Campo</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {isAdmin && (
                <button
                  onClick={handleCreateNews}
                  className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-full transition-all hover:scale-105 transform"
                  disabled={loading}
                >
                  <Plus className="w-4 h-4" />
                  Crear Noticia
                </button>
              )}
              <button
                onClick={handleRefresh}
                className={`flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full transition-all hover:scale-105 transform ${loading ? 'animate-spin' : ''}`}
                disabled={loading}
              >
                <RefreshCw className="w-4 h-4" />
                {loading ? 'Actualizando...' : 'Actualizar'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {featuredNews.length > 0 && (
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
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                <span className="bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                  Noticias Agrícolas
                </span>
                <span className="text-gray-800"> de Ecuador</span>
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Mantente informado sobre los últimos desarrollos en agricultura, ganadería y tecnología agrícola del país
              </p>
            </div>

            <div className="relative bg-white rounded-3xl shadow-2xl overflow-hidden mb-8">
              <div className="md:flex">
                <div className="md:w-1/2">
                  <img
                    src={featuredNews[currentNewsIndex]?.image || 'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=800&q=80'}
                    alt={featuredNews[currentNewsIndex]?.title}
                    className="w-full h-64 md:h-96 object-cover"
                  />
                </div>
                <div className="md:w-1/2 p-8 md:p-12">
                  <div className="flex items-center gap-2 mb-4">
                    {featuredNews[currentNewsIndex]?.trending && (
                      <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm font-medium">
                        🔥 Trending
                      </span>
                    )}
                    <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-sm font-medium capitalize">
                      {featuredNews[currentNewsIndex]?.category}
                    </span>
                  </div>

                  <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
                    {featuredNews[currentNewsIndex]?.title}
                  </h3>

                  <p className="text-gray-600 mb-6 text-lg">
                    {featuredNews[currentNewsIndex]?.summary}
                  </p>

                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {featuredNews[currentNewsIndex]?.location || 'Nacional'}
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {formatDate(featuredNews[currentNewsIndex]?.date)}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {featuredNews[currentNewsIndex]?.read_time}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 mb-6">
                    <div className="flex items-center gap-1 text-gray-500">
                      <Eye className="w-4 h-4" />
                      {featuredNews[currentNewsIndex]?.views?.toLocaleString()}
                    </div>
                    <div className="flex items-center gap-1 text-red-500">
                      <Heart className="w-4 h-4" />
                      {featuredNews[currentNewsIndex]?.likes}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => handleLike(featuredNews[currentNewsIndex]?.id)}
                      className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-full font-medium hover:from-green-700 hover:to-emerald-700 transition-all transform hover:scale-105"
                    >
                      Me Gusta
                    </button>
                    <button className="bg-gray-100 text-gray-700 px-6 py-3 rounded-full font-medium hover:bg-gray-200 transition-all transform hover:scale-105 flex items-center gap-2">
                      <Share2 className="w-4 h-4" />
                      Compartir
                    </button>
                    {isAdmin && (
                      <>
                        <button
                          onClick={() => handleEditNews(featuredNews[currentNewsIndex])}
                          className="bg-blue-100 text-blue-700 px-4 py-3 rounded-full font-medium hover:bg-blue-200 transition-all transform hover:scale-105 flex items-center gap-2"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteNews(featuredNews[currentNewsIndex]?.id)}
                          className="bg-red-100 text-red-700 px-4 py-3 rounded-full font-medium hover:bg-red-200 transition-all transform hover:scale-105 flex items-center gap-2"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
                {featuredNews.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentNewsIndex(index)}
                    className={`w-3 h-3 rounded-full transition-all ${
                      index === currentNewsIndex
                        ? 'bg-green-600 scale-125'
                        : 'bg-gray-300 hover:bg-gray-400'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Buscar noticias agrícolas..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-full focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>

            <button
              onClick={handleSearch}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-full transition-all"
              disabled={loading}
            >
              Buscar
            </button>

            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-gray-500" />
              <span className="text-sm text-gray-500 font-medium">Filtrar por:</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 mt-6">
            {categories.map((category) => {
              const IconComponent = category.icon;
              return (
                <button
                  key={category.id}
                  onClick={() => handleCategoryChange(category.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all transform hover:scale-105 ${
                    selectedCategory === category.id
                      ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                  {category.name}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {noticias.map((news) => (
                <div key={news.id} className="group bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 overflow-hidden">
                  {news.image && (
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={news.image}
                        alt={news.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      {isAdmin && (
                        <div className="absolute top-2 right-2 flex gap-2">
                          <button
                            onClick={() => handleEditNews(news)}
                            className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full transition-all transform hover:scale-110"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteNews(news.id)}
                            className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-full transition-all transform hover:scale-110"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-4">
                      {news.trending && (
                        <span className="bg-red-100 text-red-600 px-2 py-1 rounded-full text-xs font-medium">
                          🔥 Trending
                        </span>
                      )}
                      <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-sm font-medium capitalize">
                        {news.category}
                      </span>
                      <div className="flex items-center gap-1 text-gray-500 text-sm ml-auto">
                        <Eye className="w-3 h-3" />
                        {news.views?.toLocaleString()}
                      </div>
                    </div>

                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-green-600 transition-colors line-clamp-2">
                      {news.title}
                    </h3>

                    <p className="text-gray-600 mb-4 text-sm leading-relaxed line-clamp-3">
                      {news.summary}
                    </p>

                    <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
                      {news.location && (
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {news.location}
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(news.date)}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {news.read_time}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
                      <span>Por: {news.author}</span>
                    </div>

                    <div className="flex justify-between items-center">
                      <button
                        onClick={() => handleLike(news.id)}
                        className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-4 py-2 rounded-full text-sm font-medium hover:from-green-700 hover:to-emerald-700 transition-all transform hover:scale-105"
                      >
                        Leer Más
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleLike(news.id)}
                          className="p-2 hover:bg-gray-100 rounded-full transition-colors group"
                        >
                          <Heart className="w-4 h-4 text-gray-400 group-hover:text-red-500" />
                          <span className="text-xs text-gray-500 ml-1">{news.likes}</span>
                        </button>
                        <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                          <Bookmark className="w-4 h-4 text-gray-400 hover:text-blue-500" />
                        </button>
                        <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                          <Share2 className="w-4 h-4 text-gray-400 hover:text-green-500" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {noticias.length < totalNoticias && (
              <div className="text-center mt-12">
                <button
                  onClick={loadMoreNews}
                  disabled={loading}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-4 px-8 rounded-full text-lg shadow-xl hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Cargando...' : `Cargar Más Noticias (${noticias.length}/${totalNoticias})`}
                </button>
              </div>
            )}

            {noticias.length === 0 && !loading && (
              <div className="text-center py-20">
                <div className="bg-gray-100 rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                  <Newspaper className="w-12 h-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No se encontraron noticias</h3>
                <p className="text-gray-600 mb-6">
                  {searchTerm
                    ? `No hay noticias que coincidan con "${searchTerm}"`
                    : 'No hay noticias disponibles en esta categoría'
                  }
                </p>
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('todas');
                    setOffset(0);
                    cargarNoticias();
                  }}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-full transition-all"
                >
                  Ver Todas las Noticias
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <div className="bg-gray-900 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-full p-3">
                <Sprout className="w-8 h-8 text-white" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">
              AgroBot Ecuador - Noticias
            </h3>
            <p className="text-gray-400 max-w-2xl mx-auto mb-8">
              Mantente informado sobre los últimos desarrollos en agricultura ecuatoriana.
              Información confiable y actualizada para el sector agrícola.
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={handleBackToHome}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-3 px-8 rounded-full transition-all transform hover:scale-105"
              >
                Volver a AgroBot
              </button>
              {isAdmin && (
                <button
                  onClick={handleCreateNews}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-full transition-all transform hover:scale-105 flex items-center gap-2"
                  disabled={loading}
                >
                  <Plus className="w-5 h-5" />
                  Administrar Noticias
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <NewsModal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          setEditingNews(null);
        }}
        news={editingNews}
        onSave={handleSaveNews}
        title="Crear Nueva Noticia"
      />

      <NewsModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setEditingNews(null);
        }}
        news={editingNews}
        onSave={handleSaveNews}
        title="Editar Noticia"
      />
    </div>
  );
};

export default Noticias;