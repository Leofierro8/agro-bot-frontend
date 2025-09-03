// clima.js - Sistema completo de clima para Ecuador
export const ciudadesEcuador = {
  // SIERRA
  sierra: [
    { nombre: 'Quito', lat: -0.1807, lon: -78.4678, provincia: 'Pichincha', region: 'Sierra' },
    { nombre: 'Cuenca', lat: -2.9001, lon: -79.0059, provincia: 'Azuay', region: 'Sierra' },
    { nombre: 'Ambato', lat: -1.2490, lon: -78.6067, provincia: 'Tungurahua', region: 'Sierra' },
    { nombre: 'Riobamba', lat: -1.6710, lon: -78.6472, provincia: 'Chimborazo', region: 'Sierra' },
    { nombre: 'Loja', lat: -3.9928, lon: -79.2042, provincia: 'Loja', region: 'Sierra' },
    { nombre: 'Ibarra', lat: 0.3516, lon: -78.1224, provincia: 'Imbabura', region: 'Sierra' },
    { nombre: 'Latacunga', lat: -0.9347, lon: -78.6150, provincia: 'Cotopaxi', region: 'Sierra' },
    { nombre: 'Tulcán', lat: 0.8118, lon: -77.7178, provincia: 'Carchi', region: 'Sierra' },
    { nombre: 'Guaranda', lat: -1.5937, lon: -79.0037, provincia: 'Bolívar', region: 'Sierra' },
    { nombre: 'Azogues', lat: -2.7395, lon: -78.8481, provincia: 'Cañar', region: 'Sierra' },
    { nombre: 'Macas', lat: -2.3089, lon: -78.1206, provincia: 'Morona Santiago', region: 'Sierra' },
    { nombre: 'Zamora', lat: -4.0669, lon: -78.9549, provincia: 'Zamora Chinchipe', region: 'Sierra' }
  ],
  
  // COSTA
  costa: [
    { nombre: 'Guayaquil', lat: -2.1709, lon: -79.9224, provincia: 'Guayas', region: 'Costa' },
    { nombre: 'Manta', lat: -0.9677, lon: -80.7090, provincia: 'Manabí', region: 'Costa' },
    { nombre: 'Machala', lat: -3.2581, lon: -79.9553, provincia: 'El Oro', region: 'Costa' },
    { nombre: 'Portoviejo', lat: -1.0548, lon: -80.4545, provincia: 'Manabí', region: 'Costa' },
    { nombre: 'Esmeraldas', lat: 0.9592, lon: -79.6522, provincia: 'Esmeraldas', region: 'Costa' },
    { nombre: 'Milagro', lat: -2.1344, lon: -79.5941, provincia: 'Guayas', region: 'Costa' },
    { nombre: 'Babahoyo', lat: -1.8016, lon: -79.5343, provincia: 'Los Ríos', region: 'Costa' },
    { nombre: 'Quevedo', lat: -1.0281, lon: -79.4630, provincia: 'Los Ríos', region: 'Costa' },
    { nombre: 'La Libertad', lat: -2.2297, lon: -80.9106, provincia: 'Santa Elena', region: 'Costa' },
    { nombre: 'Salinas', lat: -2.2152, lon: -80.9717, provincia: 'Santa Elena', region: 'Costa' },
    { nombre: 'Bahía de Caráquez', lat: -0.5964, lon: -80.4233, provincia: 'Manabí', region: 'Costa' },
    { nombre: 'Santa Rosa', lat: -3.4486, lon: -79.9594, provincia: 'El Oro', region: 'Costa' }
  ],
  
  // AMAZONÍA
  amazonia: [
    { nombre: 'Puyo', lat: -1.4878, lon: -78.0030, provincia: 'Pastaza', region: 'Amazonía' },
    { nombre: 'Tena', lat: -0.9930, lon: -77.8130, provincia: 'Napo', region: 'Amazonía' },
    { nombre: 'Nueva Loja', lat: 0.0939, lon: -76.8978, provincia: 'Sucumbíos', region: 'Amazonía' },
    { nombre: 'Orellana', lat: -0.4664, lon: -76.9871, provincia: 'Orellana', region: 'Amazonía' },
    { nombre: 'Gualaquiza', lat: -3.4109, lon: -78.5678, provincia: 'Morona Santiago', region: 'Amazonía' },
    { nombre: 'Yantzaza', lat: -3.8206, lon: -78.7517, provincia: 'Zamora Chinchipe', region: 'Amazonía' },
    { nombre: 'Shushufindi', lat: -0.1717, lon: -76.6417, provincia: 'Sucumbíos', region: 'Amazonía' },
    { nombre: 'Coca', lat: -0.4664, lon: -76.9871, provincia: 'Orellana', region: 'Amazonía' },
    { nombre: 'Shell', lat: -1.4951, lon: -78.0648, provincia: 'Pastaza', region: 'Amazonía' }
  ],
  
  // GALÁPAGOS
  galapagos: [
    { nombre: 'Puerto Ayora', lat: -0.7442, lon: -90.3064, provincia: 'Galápagos', region: 'Galápagos' },
    { nombre: 'Puerto Baquerizo Moreno', lat: -0.9019, lon: -89.6142, provincia: 'Galápagos', region: 'Galápagos' },
    { nombre: 'Puerto Villamil', lat: -0.9578, lon: -90.9653, provincia: 'Galápagos', region: 'Galápagos' }
  ]
};

// Función para obtener todas las ciudades en un array plano
export const obtenerTodasLasCiudades = () => {
  return [
    ...ciudadesEcuador.sierra,
    ...ciudadesEcuador.costa,
    ...ciudadesEcuador.amazonia,
    ...ciudadesEcuador.galapagos
  ];
};

// Función para buscar ciudad por nombre
export const buscarCiudadPorNombre = (nombre) => {
  const todasLasCiudades = obtenerTodasLasCiudades();
  return todasLasCiudades.find(ciudad => 
    ciudad.nombre.toLowerCase().includes(nombre.toLowerCase())
  );
};

// Función para obtener ciudades por región
export const obtenerCiudadesPorRegion = (region) => {
  switch(region.toLowerCase()) {
    case 'sierra':
      return ciudadesEcuador.sierra;
    case 'costa':
      return ciudadesEcuador.costa;
    case 'amazonia':
    case 'amazonía':
      return ciudadesEcuador.amazonia;
    case 'galapagos':
    case 'galápagos':
      return ciudadesEcuador.galapagos;
    default:
      return obtenerTodasLasCiudades();
  }
};

// Función principal para obtener datos del clima
export const obtenerDatosClima = async (lat, lon, ciudad = null) => {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&current_weather=true&timezone=America/Guayaquil&forecast_days=7`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }
    
    const data = await response.json();
    
    return {
      success: true,
      data: {
        ciudad: ciudad || 'Ubicación desconocida',
        coordenadas: { lat, lon },
        actual: {
          temperatura: data.current_weather.temperature,
          velocidadViento: data.current_weather.windspeed,
          direccionViento: data.current_weather.winddirection,
          codigoClima: data.current_weather.weathercode,
          descripcionClima: obtenerDescripcionClima(data.current_weather.weathercode),
          iconoClima: obtenerIconoClima(data.current_weather.weathercode),
          fecha: new Date(data.current_weather.time)
        },
        pronostico7Dias: data.daily.time.map((fecha, index) => ({
          fecha: fecha,
          fechaFormateada: new Date(fecha).toLocaleDateString('es-EC', {
            weekday: 'long',
            day: 'numeric',
            month: 'long'
          }),
          temperaturaMax: data.daily.temperature_2m_max[index],
          temperaturaMin: data.daily.temperature_2m_min[index],
          precipitacion: data.daily.precipitation_sum[index],
          velocidadVientoMax: data.daily.wind_speed_10m_max[index],
          codigoClima: data.daily.weather_code[index],
          descripcionClima: obtenerDescripcionClima(data.daily.weather_code[index]),
          iconoClima: obtenerIconoClima(data.daily.weather_code[index])
        })),
        pronosticoHorario: data.hourly.time.slice(0, 24).map((hora, index) => ({
          hora: new Date(hora).getHours(),
          horaFormateada: new Date(hora).toLocaleTimeString('es-EC', {
            hour: '2-digit',
            minute: '2-digit'
          }),
          temperatura: data.hourly.temperature_2m[index],
          humedad: data.hourly.relative_humidity_2m[index],
          velocidadViento: data.hourly.wind_speed_10m[index],
          precipitacion: data.hourly.precipitation[index],
          codigoClima: data.hourly.weather_code[index],
          descripcionClima: obtenerDescripcionClima(data.hourly.weather_code[index]),
          iconoClima: obtenerIconoClima(data.hourly.weather_code[index])
        })),
        unidades: data.hourly_units,
        actualizadoEn: new Date().toLocaleString('es-EC')
      }
    };
  } catch (error) {
    console.error('Error al obtener datos del clima:', error);
    return {
      success: false,
      error: error.message,
      data: null
    };
  }
};

// Función para obtener clima de una ciudad específica por nombre
export const obtenerClimaCiudad = async (nombreCiudad) => {
  const ciudad = buscarCiudadPorNombre(nombreCiudad);
  
  if (!ciudad) {
    return {
      success: false,
      error: `Ciudad "${nombreCiudad}" no encontrada`,
      data: null
    };
  }
  
  return await obtenerDatosClima(ciudad.lat, ciudad.lon, ciudad.nombre);
};

// Función para obtener clima de múltiples ciudades
export const obtenerClimaMultiplesCiudades = async (nombresCiudades) => {
  const promesas = nombresCiudades.map(nombre => obtenerClimaCiudad(nombre));
  
  try {
    const resultados = await Promise.all(promesas);
    return {
      success: true,
      data: resultados.filter(resultado => resultado.success).map(resultado => resultado.data),
      errores: resultados.filter(resultado => !resultado.success).map(resultado => resultado.error)
    };
  } catch (error) {
    return {
      success: false,
      error: 'Error al obtener datos de múltiples ciudades',
      data: null
    };
  }
};

// Función para obtener descripción del clima basada en códigos WMO
export const obtenerDescripcionClima = (codigo) => {
  const descripciones = {
    0: 'Despejado',
    1: 'Mayormente despejado',
    2: 'Parcialmente nublado',
    3: 'Nublado',
    45: 'Neblinoso',
    48: 'Escarcha depositada',
    51: 'Llovizna ligera',
    53: 'Llovizna moderada',
    55: 'Llovizna intensa',
    56: 'Llovizna helada ligera',
    57: 'Llovizna helada intensa',
    61: 'Lluvia ligera',
    63: 'Lluvia moderada',
    65: 'Lluvia intensa',
    66: 'Lluvia helada ligera',
    67: 'Lluvia helada intensa',
    71: 'Nieve ligera',
    73: 'Nieve moderada',
    75: 'Nieve intensa',
    77: 'Granizo fino',
    80: 'Chubascos ligeros',
    81: 'Chubascos moderados',
    82: 'Chubascos intensos',
    85: 'Chubascos de nieve ligeros',
    86: 'Chubascos de nieve intensos',
    95: 'Tormenta ligera',
    96: 'Tormenta con granizo ligero',
    99: 'Tormenta con granizo intenso'
  };
  
  return descripciones[codigo] || 'Condición desconocida';
};

// Función para obtener emoji/icono del clima
export const obtenerIconoClima = (codigo) => {
  const iconos = {
    0: '☀️',    // Despejado
    1: '🌤️',    // Mayormente despejado
    2: '⛅',    // Parcialmente nublado
    3: '☁️',    // Nublado
    45: '🌫️',   // Neblinoso
    48: '🌫️',   // Escarcha
    51: '🌦️',   // Llovizna ligera
    53: '🌦️',   // Llovizna moderada
    55: '🌧️',   // Llovizna intensa
    56: '🌧️',   // Llovizna helada
    57: '🌧️',   // Llovizna helada intensa
    61: '🌧️',   // Lluvia ligera
    63: '🌧️',   // Lluvia moderada
    65: '⛈️',   // Lluvia intensa
    66: '🌨️',   // Lluvia helada
    67: '🌨️',   // Lluvia helada intensa
    71: '🌨️',   // Nieve ligera
    73: '❄️',   // Nieve moderada
    75: '❄️',   // Nieve intensa
    77: '🌨️',   // Granizo fino
    80: '🌦️',   // Chubascos ligeros
    81: '⛈️',   // Chubascos moderados
    82: '⛈️',   // Chubascos intensos
    85: '🌨️',   // Chubascos de nieve ligeros
    86: '❄️',   // Chubascos de nieve intensos
    95: '⛈️',   // Tormenta ligera
    96: '⛈️',   // Tormenta con granizo ligero
    99: '⛈️'    // Tormenta con granizo intenso
  };
  
  return iconos[codigo] || '🌡️';
};

// Función para obtener recomendaciones agrícolas basadas en el clima
export const obtenerRecomendacionesAgricolas = (datosClima) => {
  if (!datosClima || !datosClima.actual) {
    return [];
  }
  
  const recomendaciones = [];
  const temp = datosClima.actual.temperatura;
  const precipitacion = datosClima.pronostico7Dias[0]?.precipitacion || 0;
  const viento = datosClima.actual.velocidadViento;
  
  // Recomendaciones basadas en temperatura
  if (temp < 10) {
    recomendaciones.push({
      tipo: 'temperatura',
      nivel: 'alerta',
      titulo: 'Temperatura Baja',
      mensaje: 'Proteja los cultivos sensibles al frío. Considere invernaderos o coberturas.',
      icono: '🥶'
    });
  } else if (temp > 35) {
    recomendaciones.push({
      tipo: 'temperatura',
      nivel: 'alerta',
      titulo: 'Temperatura Alta',
      mensaje: 'Incremente el riego y proporcione sombra a cultivos sensibles.',
      icono: '🔥'
    });
  } else if (temp >= 20 && temp <= 25) {
    recomendaciones.push({
      tipo: 'temperatura',
      nivel: 'bueno',
      titulo: 'Temperatura Óptima',
      mensaje: 'Condiciones ideales para la mayoría de cultivos tropicales.',
      icono: '🌡️'
    });
  }
  
  // Recomendaciones basadas en precipitación
  if (precipitacion > 50) {
    recomendaciones.push({
      tipo: 'lluvia',
      nivel: 'alerta',
      titulo: 'Lluvia Abundante',
      mensaje: 'Revise drenajes y esté atento a posibles enfermedades fúngicas.',
      icono: '🌧️'
    });
  } else if (precipitacion < 5) {
    recomendaciones.push({
      tipo: 'lluvia',
      nivel: 'precaucion',
      titulo: 'Poca Lluvia',
      mensaje: 'Considere aumentar la frecuencia de riego.',
      icono: '💧'
    });
  }
  
  // Recomendaciones basadas en viento
  if (viento > 25) {
    recomendaciones.push({
      tipo: 'viento',
      nivel: 'alerta',
      titulo: 'Vientos Fuertes',
      mensaje: 'Asegure estructuras y proteja plantas altas con tutores.',
      icono: '💨'
    });
  }
  
  return recomendaciones;
};

// Función utilitaria para formatear temperatura
export const formatearTemperatura = (temp) => {
  return `${Math.round(temp)}°C`;
};

// Función utilitaria para formatear velocidad del viento
export const formatearViento = (velocidad) => {
  return `${Math.round(velocidad)} km/h`;
};

// Función utilitaria para formatear precipitación
export const formatearPrecipitacion = (precipitacion) => {
  return `${Math.round(precipitacion * 10) / 10} mm`;
};

// Función para detectar ubicación del usuario (requiere permisos)
export const obtenerUbicacionUsuario = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocalización no soportada por este navegador'));
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lon: position.coords.longitude
        });
      },
      (error) => {
        reject(new Error(`Error de geolocalización: ${error.message}`));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutos
      }
    );
  });
};

// Función para obtener clima de ubicación actual
export const obtenerClimaUbicacionActual = async () => {
  try {
    const ubicacion = await obtenerUbicacionUsuario();
    return await obtenerDatosClima(ubicacion.lat, ubicacion.lon, 'Tu ubicación');
  } catch (error) {
    return {
      success: false,
      error: error.message,
      data: null
    };
  }
};

export default {
  ciudadesEcuador,
  obtenerTodasLasCiudades,
  buscarCiudadPorNombre,
  obtenerCiudadesPorRegion,
  obtenerDatosClima,
  obtenerClimaCiudad,
  obtenerClimaMultiplesCiudades,
  obtenerDescripcionClima,
  obtenerIconoClima,
  obtenerRecomendacionesAgricolas,
  formatearTemperatura,
  formatearViento,
  formatearPrecipitacion,
  obtenerUbicacionUsuario,
  obtenerClimaUbicacionActual
};