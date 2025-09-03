import React, { useState, useEffect } from 'react';
import { X, Save, Upload, AlertTriangle } from 'lucide-react';

const NewsModal = ({ isOpen, onClose, news, onSave, title }) => {
  const [localFormData, setLocalFormData] = useState({
    title: '',
    summary: '',
    content: '',
    category: 'cultivos',
    location: '',
    author: '',
    read_time: '',
    trending: false
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setLocalFormData(news || {
        title: '',
        summary: '',
        content: '',
        category: 'cultivos',
        location: '',
        author: '',
        read_time: '',
        trending: false
      });
      setImagePreview(news?.image || '');
      setImageFile(null);
      setError('');
    }
  }, [isOpen, news]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setLocalFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validar tamaño del archivo (5MB máximo)
      if (file.size > 5 * 1024 * 1024) {
        setError('El archivo es demasiado grande. Máximo 5MB.');
        return;
      }

      // Validar tipo de archivo
      if (!file.type.startsWith('image/')) {
        setError('Solo se permiten archivos de imagen.');
        return;
      }

      setImageFile(file);
      setError('');
      
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    const errors = [];

    if (!localFormData.title?.trim()) {
      errors.push('El título es obligatorio');
    }
    if (!localFormData.summary?.trim()) {
      errors.push('El resumen es obligatorio');
    }
    if (!localFormData.content?.trim()) {
      errors.push('El contenido es obligatorio');
    }
    if (!localFormData.category?.trim()) {
      errors.push('La categoría es obligatoria');
    }
    if (!localFormData.author?.trim()) {
      errors.push('El autor es obligatorio');
    }
    if (!localFormData.read_time?.trim()) {
      errors.push('El tiempo de lectura es obligatorio');
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Validar formulario
      const validationErrors = validateForm();
      if (validationErrors.length > 0) {
        setError(validationErrors.join(', '));
        setLoading(false);
        return;
      }

      // Crear FormData
      const submitData = new FormData();
      
      // Añadir campos de texto
      submitData.append('title', localFormData.title.trim());
      submitData.append('summary', localFormData.summary.trim());
      submitData.append('content', localFormData.content.trim());
      submitData.append('category', localFormData.category.trim());
      submitData.append('location', localFormData.location?.trim() || '');
      submitData.append('author', localFormData.author.trim());
      submitData.append('read_time', localFormData.read_time.trim());
      submitData.append('trending', localFormData.trending.toString());

      // Añadir imagen si existe
      if (imageFile) {
        submitData.append('image', imageFile);
      }

      // Log para debug
      console.log('Enviando datos del formulario:');
      for (let [key, value] of submitData.entries()) {
        if (key === 'image') {
          console.log(key, ':', 'Archivo de imagen -', value.name, value.size, 'bytes');
        } else {
          console.log(key, ':', value);
        }
      }

      // Llamar a la función de guardado
      await onSave(submitData);
      
    } catch (error) {
      console.error('Error en handleSubmit:', error);
      setError(error.message || 'Error al procesar el formulario');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const categories = [
    { id: 'cultivos', name: 'Cultivos' },
    { id: 'clima', name: 'Clima Agrícola' },
    { id: 'tecnologia', name: 'Tecnología' },
    { id: 'mercado', name: 'Precios & Mercado' },
    { id: 'sostenibilidad', name: 'Sostenibilidad' },
    { id: 'ganaderia', name: 'Ganadería' }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              disabled={loading}
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {error && (
          <div className="mx-6 mt-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              {error}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Título *
              </label>
              <input
                type="text"
                name="title"
                value={localFormData.title || ''}
                onChange={handleInputChange}
                required
                disabled={loading}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="Título de la noticia"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Categoría *
              </label>
              <select
                name="category"
                value={localFormData.category || 'cultivos'}
                onChange={handleInputChange}
                required
                disabled={loading}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Resumen *
            </label>
            <textarea
              name="summary"
              value={localFormData.summary || ''}
              onChange={handleInputChange}
              required
              disabled={loading}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
              placeholder="Breve resumen de la noticia"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Contenido *
            </label>
            <textarea
              name="content"
              value={localFormData.content || ''}
              onChange={handleInputChange}
              required
              disabled={loading}
              rows={8}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
              placeholder="Contenido completo de la noticia"
            />
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ubicación
              </label>
              <input
                type="text"
                name="location"
                value={localFormData.location || ''}
                onChange={handleInputChange}
                disabled={loading}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="ej: Quito, Guayaquil, Nacional"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Autor *
              </label>
              <input
                type="text"
                name="author"
                value={localFormData.author || ''}
                onChange={handleInputChange}
                required
                disabled={loading}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="Nombre del autor"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tiempo de lectura *
              </label>
              <input
                type="text"
                name="read_time"
                value={localFormData.read_time || ''}
                onChange={handleInputChange}
                required
                disabled={loading}
                placeholder="ej: 5 min"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Imagen
            </label>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  disabled={loading}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
                <div className="text-sm text-gray-500">
                  Máximo 5MB
                </div>
              </div>
              
              {imagePreview && (
                <div className="relative w-full h-48 border-2 border-dashed border-gray-300 rounded-lg overflow-hidden">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
                    Vista previa
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              name="trending"
              id="trending"
              checked={localFormData.trending || false}
              onChange={handleInputChange}
              disabled={loading}
              className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500 disabled:cursor-not-allowed"
            />
            <label htmlFor="trending" className="text-sm text-gray-700 cursor-pointer">
              Marcar como noticia destacada (trending)
            </label>
          </div>

          <div className="flex justify-end gap-4 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-6 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Guardar
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewsModal;