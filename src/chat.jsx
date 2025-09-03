import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Send, Bot, User, Plus, Trash2, Sprout, Brain, Menu, X, AlertTriangle, Search, BarChart3, TrendingUp, MapPin, Calculator, DollarSign, Leaf, MessageSquare, HelpCircle, Settings, LogOut, ChevronDown, ChevronUp, Sun, Moon, AlertCircle, Thermometer, Droplets, Cloud, PieChart as PieChartIcon } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, Legend, PieChart, Pie, AreaChart, Area, ComposedChart, Scatter, ScatterChart } from 'recharts';
import { datasetAgrobot } from './dataset_agrobot_ecuador_5000.js';

const GEMINI_API_KEY = 'AIzaSyA8QZj8sSQhW76GTbJYiWU9nzSuD0xFbHc';

const ChatBot = () => {
  const [currentChatId, setCurrentChatId] = useState(null);
  const [chats, setChats] = useState({});
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [userProfile, setUserProfile] = useState({ name: 'Usuario', email: 'usuario@example.com' });
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredChats, setFilteredChats] = useState([]);
  const [showHelp, setShowHelp] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [authError, setAuthError] = useState(false);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  const fetchChatMessages = async (chatId) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setAuthError(true);
        return [];
      }
      const response = await axios.get(`https://agro-bot-api.vercel.app/api/messages/chat/${chatId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const messages = response.data.messages?.map(msg => {
        let parsedChartData = null;
        if (msg.chart_data) {
          try {
            parsedChartData = typeof msg.chart_data === 'string'
              ? JSON.parse(msg.chart_data)
              : msg.chart_data;
          } catch (error) {
            console.error('Error parsing chart_data:', error);
          }
        }
        return {
          ...msg,
          chartData: parsedChartData,
          sender: msg.sender_name || msg.sender
        };
      }) || [];
      return messages;
    } catch (error) {
      console.error('Error al cargar mensajes del chat:', error);
      if (error.response?.status === 401) {
        setAuthError(true);
      }
      return [];
    }
  };

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setAuthError(true);
          return;
        }
        const response = await axios.get('https://agro-bot-api.vercel.app/api/usuarios/perfil', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data?.usuario) {
          setUserProfile(response.data.usuario);
          setAuthError(false);
        }
      } catch (error) {
        console.error('Error al obtener perfil:', error);
        if (error.response?.status === 401) {
          setAuthError(true);
        }
      }
    };

    const fetchChats = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setAuthError(true);
          return;
        }
        const response = await axios.get('https://agro-bot-api.vercel.app/api/chats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data?.chats) {
          const chatsData = await Promise.all(response.data.chats.map(async (chat) => {
            const messages = await fetchChatMessages(chat.id);
            return {
              ...chat,
              messages
            };
          }));
          const chatsObj = chatsData.reduce((acc, chat) => {
            acc[chat.id] = chat;
            return acc;
          }, {});
          setChats(chatsObj);
          setAuthError(false);
        }
      } catch (error) {
        console.error('Error al obtener chats:', error);
        if (error.response?.status === 401) {
          setAuthError(true);
        }
      }
    };

    fetchUserProfile();
    fetchChats();
  }, []);

  const saveMessageToServer = async (chatId, message) => {
    try {
      const token = localStorage.getItem('token');
      if (!token || authError) return;
      let chartDataString = null;
      if (message.chartData) {
        try {
          chartDataString = typeof message.chartData === 'string'
            ? message.chartData
            : JSON.stringify(message.chartData);
        } catch (error) {
          console.error('Error al serializar chart_data:', error);
        }
      }
      await axios.post(
        'https://agro-bot-api.vercel.app/api/messages',
        {
          chat_id: chatId,
          text: message.text,
          sender_name: message.sender,
          statistics: message.statistics ? JSON.stringify(message.statistics) : null,
          is_restricted: message.isRestricted || false,
          is_error: message.isError || false,
          chart_data: chartDataString
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (error) {
      console.error('Error al guardar mensaje:', error);
      if (error.response?.status === 401) {
        setAuthError(true);
      }
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => scrollToBottom(), [chats, currentChatId]);

  useEffect(() => {
    const filtered = Object.values(chats).filter(chat =>
      chat.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredChats(filtered);
  }, [searchQuery, chats]);

  const createNewChat = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token || authError) return;
      const response = await axios.post(
        'https://agro-bot-api.vercel.app/api/chats',
        { title: 'Nueva Consulta Agrícola' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const newChat = response.data.chat;
      setChats(prev => ({
        ...prev,
        [newChat.id]: { ...newChat, messages: [] }
      }));
      setCurrentChatId(newChat.id);
      setSidebarOpen(false);
    } catch (error) {
      console.error('Error al crear chat:', error);
      if (error.response?.status === 401) {
        setAuthError(true);
      }
    }
  };

  const deleteChat = async (chatId) => {
    try {
      const token = localStorage.getItem('token');
      if (!token || authError) return;
      await axios.delete(`https://agro-bot-api.vercel.app/api/chats/${chatId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setChats(prev => {
        const newChats = { ...prev };
        delete newChats[chatId];
        return newChats;
      });
      if (currentChatId === chatId) {
        const remainingChats = Object.keys(chats).filter(id => id !== chatId);
        setCurrentChatId(remainingChats.length > 0 ? remainingChats[0] : null);
      }
    } catch (error) {
      console.error('Error al eliminar chat:', error);
      if (error.response?.status === 401) {
        setAuthError(true);
      }
    }
  };

  const updateChatTitle = async (chatId, firstMessage) => {
    const title = firstMessage.length > 30
      ? firstMessage.substring(0, 30) + '...'
      : firstMessage;
    try {
      const token = localStorage.getItem('token');
      if (!token || authError) return;
      await axios.put(
        `https://agro-bot-api.vercel.app/api/chats/${chatId}`,
        { title },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setChats(prev => ({
        ...prev,
        [chatId]: {
          ...prev[chatId],
          title
        }
      }));
    } catch (error) {
      console.error('Error al actualizar título:', error);
    }
  };

  const analyzeDataset = (provincia = null) => {
    let filteredDataset = datasetAgrobot;
    if (provincia) {
      filteredDataset = datasetAgrobot.filter(d => d.provincia === provincia);
    }

    const totalRegistros = filteredDataset.length;
    const productos = [...new Set(filteredDataset.map(d => d.producto))];
    const provincias = [...new Set(filteredDataset.map(d => d.provincia))];
    const regiones = [...new Set(filteredDataset.map(d => d.region))];
    const anos = [...new Set(filteredDataset.map(d => d.año))].sort();

    const produccionPorRegion = filteredDataset.reduce((acc, item) => {
      const region = item.region || 'Sin especificar';
      if (!acc[region]) {
        acc[region] = {
          produccion: 0,
          superficie: 0,
          registros: 0,
          exportacion: 0,
          rendimientoPromedio: 0,
          productosUnicos: new Set(),
          ingresosTotales: 0
        };
      }
      acc[region].produccion += item.rendimiento_toneladas || 0;
      acc[region].superficie += item.superficie_hectareas || 0;
      acc[region].exportacion += item.peso_toneladas || 0;
      acc[region].ingresosTotales += (item.peso_toneladas || 0) * 800;
      acc[region].registros += 1;
      acc[region].productosUnicos.add(item.producto);
      return acc;
    }, {});

    Object.keys(produccionPorRegion).forEach(region => {
      const data = produccionPorRegion[region];
      data.rendimientoPromedio = data.superficie > 0 ? data.produccion / data.superficie : 0;
      data.productosUnicos = data.productosUnicos.size;
      data.eficienciaExportacion = data.produccion > 0 ? (data.exportacion / data.produccion) * 100 : 0;
    });

    const productoRendimiento = filteredDataset.reduce((acc, item) => {
      const producto = item.producto;
      if (!acc[producto]) {
        acc[producto] = {
          rendimiento: 0,
          superficie: 0,
          peso_exportado: 0,
          registros: 0,
          regionesPresente: new Set(),
          provinciasPresente: new Set(),
          ingresosPotenciales: 0,
          costoPromedio: 0
        };
      }
      acc[producto].rendimiento += item.rendimiento_toneladas || 0;
      acc[producto].superficie += item.superficie_hectareas || 0;
      acc[producto].peso_exportado += item.peso_toneladas || 0;
      acc[producto].ingresosPotenciales += (item.peso_toneladas || 0) * 800;
      acc[producto].registros += 1;
      acc[producto].regionesPresente.add(item.region);
      acc[producto].provinciasPresente.add(item.provincia);
      return acc;
    }, {});

    Object.keys(productoRendimiento).forEach(producto => {
      const data = productoRendimiento[producto];
      data.rendimientoPorHa = data.superficie > 0 ? data.rendimiento / data.superficie : 0;
      data.porcentajeExportacion = data.rendimiento > 0 ? (data.peso_exportado / data.rendimiento) * 100 : 0;
      data.regionesPresente = data.regionesPresente.size;
      data.provinciasPresente = data.provinciasPresente.size;
      data.rentabilidadPorHa = data.superficie > 0 ? data.ingresosPotenciales / data.superficie : 0;
    });

    const topProductos = {
      rendimiento: Object.entries(productoRendimiento)
        .sort((a, b) => b[1].rendimiento - a[1].rendimiento)
        .slice(0, 10),
      superficie: Object.entries(productoRendimiento)
        .sort((a, b) => b[1].superficie - a[1].superficie)
        .slice(0, 10),
      exportacion: Object.entries(productoRendimiento)
        .sort((a, b) => b[1].peso_exportado - a[1].peso_exportado)
        .slice(0, 10),
      rendimientoPorHa: Object.entries(productoRendimiento)
        .sort((a, b) => b[1].rendimientoPorHa - a[1].rendimientoPorHa)
        .slice(0, 10),
      rentabilidad: Object.entries(productoRendimiento)
        .sort((a, b) => b[1].rentabilidadPorHa - a[1].rentabilidadPorHa)
        .slice(0, 10)
    };

    return {
      resumen: {
        totalRegistros,
        productos: productos.length,
        provincias: provincias.length,
        regiones: regiones.length,
        anos: anos.length,
        rangoAnos: `${Math.min(...anos)}-${Math.max(...anos)}`
      },
      produccionPorRegion,
      productoRendimiento,
      productos,
      provincias,
      regiones,
      anos,
      topProductos
    };
  };

  const searchRelevantData = (query, limit = 25) => {
    const q = query.toLowerCase();
    const keywords = q.split(' ').filter(word => word.length > 2);
    const relevantData = datasetAgrobot.filter(d => {
      const searchableText = [
        d.provincia,
        d.producto,
        d.region,
        d.sistema_riego,
        d.clima,
        d.tipo_suelo,
        d.fertilizante,
        d.destino_exportacion
      ].join(' ').toLowerCase();
      return keywords.some(keyword => searchableText.includes(keyword)) ||
             searchableText.includes(q);
    }).slice(0, limit);
    return relevantData.sort((a, b) => {
      const scoreA = (a.rendimiento_toneladas || 0) + (a.superficie_hectareas || 0) + (a.peso_toneladas || 0);
      const scoreB = (b.rendimiento_toneladas || 0) + (b.superficie_hectareas || 0) + (b.peso_toneladas || 0);
      return scoreB - scoreA;
    });
  };

  const generateAdvancedChartData = (relevantData, query) => {
    const dataToUse = relevantData.length > 0 ? relevantData : datasetAgrobot.slice(0, 50);
    if (!dataToUse || dataToUse.length === 0) return null;
    const regionData = dataToUse.reduce((acc, item) => {
      const key = item.region || 'Sin especificar';
      if (!acc[key]) {
        acc[key] = {
          region: key,
          produccion: 0,
          superficie: 0,
          exportacion: 0,
          registros: 0,
          ingresos: 0,
          eficiencia: 0
        };
      }
      acc[key].produccion += item.rendimiento_toneladas || 0;
      acc[key].superficie += item.superficie_hectareas || 0;
      acc[key].exportacion += item.peso_toneladas || 0;
      acc[key].ingresos += (item.peso_toneladas || 0) * 800;
      acc[key].registros += 1;
      return acc;
    }, {});
    Object.values(regionData).forEach(region => {
      region.rendimientoPorHa = region.superficie > 0 ? region.produccion / region.superficie : 0;
      region.eficiencia = region.produccion > 0 ? (region.exportacion / region.produccion) * 100 : 0;
      region.ingresosPorHa = region.superficie > 0 ? region.ingresos / region.superficie : 0;
    });
    const productoData = dataToUse.reduce((acc, item) => {
      const key = item.producto;
      if (!acc[key]) {
        acc[key] = {
          producto: key.length > 15 ? key.substring(0, 12) + '...' : key,
          produccion: 0,
          superficie: 0,
          exportacion: 0,
          ingresos: 0,
          registros: 0
        };
      }
      acc[key].produccion += item.rendimiento_toneladas || 0;
      acc[key].superficie += item.superficie_hectareas || 0;
      acc[key].exportacion += item.peso_toneladas || 0;
      acc[key].ingresos += (item.peso_toneladas || 0) * 800;
      acc[key].registros += 1;
      return acc;
    }, {});
    Object.values(productoData).forEach(producto => {
      producto.rendimientoPorHa = producto.superficie > 0 ? producto.produccion / producto.superficie : 0;
      producto.rentabilidad = producto.superficie > 0 ? producto.ingresos / producto.superficie : 0;
      producto.eficienciaExportacion = producto.produccion > 0 ? (producto.exportacion / producto.produccion) * 100 : 0;
    });
    const temporalData = dataToUse.reduce((acc, item) => {
      const year = item.año;
      if (!acc[year]) {
        acc[year] = {
          año: year,
          produccion: 0,
          superficie: 0,
          exportacion: 0,
          registros: 0
        };
      }
      acc[year].produccion += item.rendimiento_toneladas || 0;
      acc[year].superficie += item.superficie_hectareas || 0;
      acc[year].exportacion += item.peso_toneladas || 0;
      acc[year].registros += 1;
      return acc;
    }, {});
    Object.values(temporalData).forEach(year => {
      year.rendimientoPorHa = year.superficie > 0 ? year.produccion / year.superficie : 0;
    });
    const provinciaData = dataToUse.reduce((acc, item) => {
      const key = item.provincia;
      if (!acc[key]) {
        acc[key] = {
          provincia: key,
          produccion: 0,
          superficie: 0,
          participacion: 0
        };
      }
      acc[key].produccion += item.rendimiento_toneladas || 0;
      acc[key].superficie += item.superficie_hectareas || 0;
      return acc;
    }, {});
    const totalProduccion = Object.values(provinciaData).reduce((sum, p) => sum + p.produccion, 0);
    Object.values(provinciaData).forEach(provincia => {
      provincia.participacion = totalProduccion > 0 ? (provincia.produccion / totalProduccion) * 100 : 0;
      provincia.rendimientoPorHa = provincia.superficie > 0 ? provincia.produccion / provincia.superficie : 0;
    });
    return {
      regionData: Object.values(regionData).slice(0, 8),
      productoData: Object.values(productoData).slice(0, 8),
      temporalData: Object.values(temporalData).sort((a, b) => a.año - b.año),
      provinciaData: Object.values(provinciaData).slice(0, 10),
      query: query,
      hasSpecificData: relevantData.length > 0
    };
  };

  const generateContextForGemini = (userMessage, relevantData) => {
    const analysis = analyzeDataset();
    let context = `Eres AgroBot Pro, un asistente especializado en agricultura ecuatoriana con acceso a información actualizada sobre producción agrícola nacional.
INFORMACIÓN DISPONIBLE PARA ANÁLISIS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Base de datos: ${analysis.resumen.totalRegistros.toLocaleString()} registros de producción
• Productos monitoreados: ${analysis.resumen.productos} cultivos diferentes
• Cobertura geográfica: ${analysis.resumen.provincias} provincias, ${analysis.resumen.regiones} regiones
• Período de análisis: ${analysis.resumen.rangoAnos}
PRINCIPALES PRODUCTOS POR RENDIMIENTO NACIONAL:
${analysis.topProductos.rendimiento.slice(0, 5).map((item, i) =>
  `${i+1}. ${item[0]}: ${Math.round(item[1].rendimiento).toLocaleString()} toneladas totales`
).join('\n')}
PRODUCTOS MÁS EFICIENTES (RENDIMIENTO/HECTÁREA):
${analysis.topProductos.rendimientoPorHa.slice(0, 5).map((item, i) =>
  `${i+1}. ${item[0]}: ${item[1].rendimientoPorHa.toFixed(2)} ton/ha`
).join('\n')}
ANÁLISIS POR REGIÓN:
${Object.entries(analysis.produccionPorRegion).map(([region, data]) =>
  `• ${region}: ${Math.round(data.produccion).toLocaleString()} ton en ${Math.round(data.superficie).toLocaleString()} ha (${data.rendimientoPromedio.toFixed(2)} ton/ha, ${data.eficienciaExportacion.toFixed(1)}% exportado)`
).join('\n')}`;
    if (relevantData.length > 0) {
      context += `\n\nDATOS ESPECÍFICOS RELACIONADOS CON TU CONSULTA:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Encontré ${relevantData.length} registros directamente relacionados:\n`;
      relevantData.slice(0, 10).forEach((item, index) => {
        context += `\n${index + 1}. ${item.producto} - ${item.provincia} (${item.region})
   📅 Período: ${item.año}/${item.mes}
   🌾 Superficie: ${(item.superficie_hectareas || 0).toLocaleString()} hectáreas
   📈 Producción: ${(item.rendimiento_toneladas || 0).toLocaleString()} toneladas
   📦 Exportado: ${(item.peso_toneladas || 0).toLocaleString()} toneladas
   💧 Sistema riego: ${item.sistema_riego || 'No especificado'}
   🌡️ Clima: ${item.clima || 'No especificado'}
   🌱 Tipo suelo: ${item.tipo_suelo || 'No especificado'}
   🌍 Destino: ${item.destino_exportacion || 'Mercado local'}
   ⚡ Rendimiento/Ha: ${item.superficie_hectareas > 0 ? (item.rendimiento_toneladas / item.superficie_hectareas).toFixed(2) : 'N/A'} ton/ha`;
      });
      const totalSuperficie = relevantData.reduce((sum, d) => sum + (d.superficie_hectareas || 0), 0);
      const totalProduccion = relevantData.reduce((sum, d) => sum + (d.rendimiento_toneladas || 0), 0);
      const totalExportacion = relevantData.reduce((sum, d) => sum + (d.peso_toneladas || 0), 0);
      const promedioRendimiento = totalSuperficie > 0 ? totalProduccion / totalSuperficie : 0;
      const ingresosPotenciales = totalExportacion * 800;
      context += `\n\nRESUMEN ANALÍTICO:
• Superficie total analizada: ${totalSuperficie.toLocaleString()} hectáreas
• Producción total: ${totalProduccion.toLocaleString()} toneladas
• Volumen exportado: ${totalExportacion.toLocaleString()} toneladas
• Rendimiento promedio: ${promedioRendimiento.toFixed(2)} toneladas/hectárea
• Eficiencia exportadora: ${totalProduccion > 0 ? ((totalExportacion / totalProduccion) * 100).toFixed(1) : 0}%
• Ingresos potenciales: $${ingresosPotenciales.toLocaleString()} USD`;
    }
    context += `\n\nINSTRUCCIONES PARA RESPUESTA ÓPTIMA:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. SIEMPRE proporciona una respuesta completa y educativa
2. Incluye números específicos, comparaciones y análisis de tendencias
3. Menciona provincias, regiones y datos concretos de producción
4. Proporciona recomendaciones prácticas para agricultores ecuatorianos
5. Analiza rentabilidad, eficiencia y oportunidades de mercado
6. Compara con otros cultivos cuando sea relevante
7. Incluye consejos sobre mejores prácticas agronómicas
8. Estructura la respuesta de forma clara y profesional
9. NO uses asteriscos (*), negritas (**), ni formato markdown
10. Evita mencionar explícitamente "el dataset" o "la base de datos"
11. Presenta la información como conocimiento especializado del sector
12. Incluye análisis de factores climáticos, de suelo y riego cuando sea relevante
CONSULTA DEL USUARIO: "${userMessage}"
Responde de manera completa y profesional, como un experto consultor agrícola ecuatoriano, SIN usar formato markdown y proporcionando valor educativo y práctico.`;
    return context;
  };

  const callGeminiWithContext = async (userMessage) => {
    try {
      if (authError) {
        return {
          response: "Para continuar utilizando AgroBot Pro, necesitas estar autenticado. Por favor, inicia sesión nuevamente para acceder a todas las funcionalidades del sistema.",
          relevantData: [],
          hasData: false,
          dataStats: null,
          chartData: null
        };
      }
      const relevantData = searchRelevantData(userMessage, 20);
      const contextPrompt = generateContextForGemini(userMessage, relevantData);
      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-goog-api-key': GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: contextPrompt }] }],
          generationConfig: {
            temperature: 0.8,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 6000
          }
        })
      });
      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }
      const data = await response.json();
      let aiResponse = data.candidates[0].content.parts[0].text;
      aiResponse = aiResponse
        .replace(/\*\*(.*?)\*\*/g, '$1')
        .replace(/\*(.*?)\*/g, '$1')
        .replace(/#{1,6}\s/g, '')
        .replace(/`(.*?)`/g, '$1')
        .replace(/```[\s\S]*?```/g, '');
      const chartData = generateAdvancedChartData(relevantData, userMessage);
      return {
        response: aiResponse,
        relevantData: relevantData,
        hasData: relevantData.length > 0,
        dataStats: {
          totalRegistros: relevantData.length,
          totalSuperficie: relevantData.reduce((sum, d) => sum + (d.superficie_hectareas || 0), 0),
          totalProduccion: relevantData.reduce((sum, d) => sum + (d.rendimiento_toneladas || 0), 0),
          totalExportacion: relevantData.reduce((sum, d) => sum + (d.peso_toneladas || 0), 0),
          ingresosPotenciales: relevantData.reduce((sum, d) => sum + ((d.peso_toneladas || 0) * 800), 0)
        },
        chartData: chartData
      };
    } catch (error) {
      console.error('Error calling Gemini:', error);
      return {
        response: `Se produjo un error al procesar tu consulta agrícola.
Error detectado: ${error.message}
Como alternativa, puedo ayudarte con:
• Análisis de producción por regiones del Ecuador
• Comparación de rendimientos entre cultivos
• Recomendaciones de siembra por época
• Evaluación de rentabilidad de cultivos
• Mejores prácticas agronómicas
Por favor, reformula tu pregunta o intenta con una consulta más específica.`,
        relevantData: [],
        hasData: false,
        dataStats: null,
        chartData: null
      };
    }
  };

  const sendMessage = async () => {
    if (!message.trim()) return;
    let chatId = currentChatId;
    let isNewChat = false;
    if (!chatId && !authError) {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setAuthError(true);
          return;
        }
        const response = await axios.post(
          'https://agro-bot-api.vercel.app/api/chats',
          { title: 'Nueva Consulta Agrícola' },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const newChat = response.data.chat;
        chatId = newChat.id;
        isNewChat = true;
        setChats(prev => ({
          ...prev,
          [chatId]: { ...newChat, messages: [] }
        }));
        setCurrentChatId(chatId);
      } catch (error) {
        console.error('Error al crear chat:', error);
        if (error.response?.status === 401) {
          setAuthError(true);
        }
        return;
      }
    }
    const userMessage = {
      id: Date.now(),
      text: message,
      sender: 'user',
      timestamp: new Date().toISOString()
    };
    if (chatId) {
      setChats(prev => ({
        ...prev,
        [chatId]: {
          ...prev[chatId],
          messages: [...(prev[chatId]?.messages || []), userMessage]
        }
      }));
    }
    const currentMessage = message;
    setMessage('');
    setIsLoading(true);
    if (chatId && (isNewChat || (currentChat && currentChat.messages.length === 0))) {
      await updateChatTitle(chatId, currentMessage);
    }
    try {
      const result = await callGeminiWithContext(currentMessage);
      const botMessage = {
        id: Date.now() + 1,
        text: result.response,
        sender: 'bot',
        statistics: result.dataStats,
        isRestricted: false,
        isError: false,
        chartData: result.chartData,
        timestamp: new Date().toISOString(),
        hasRealData: result.hasData
      };
      if (chatId) {
        setChats(prev => ({
          ...prev,
          [chatId]: {
            ...prev[chatId],
            messages: [...(prev[chatId]?.messages || []), botMessage]
          }
        }));
        if (!authError) {
          try {
            await saveMessageToServer(chatId, userMessage);
            await saveMessageToServer(chatId, botMessage);
          } catch (saveError) {
            console.error('Error al guardar mensaje:', saveError);
          }
        }
      }
    } catch (error) {
      console.error('Error en sendMessage:', error);
      const errorMessage = {
        id: Date.now() + 1,
        text: "Se produjo un error al procesar tu consulta agrícola. Como experto en agricultura ecuatoriana, puedo ayudarte con información sobre cultivos, producción, exportaciones y recomendaciones técnicas. Por favor, intenta reformular tu pregunta.",
        sender: 'bot',
        timestamp: new Date().toISOString(),
        isError: true
      };
      if (chatId) {
        setChats(prev => ({
          ...prev,
          [chatId]: {
            ...prev[chatId],
            messages: [...(prev[chatId]?.messages || []), errorMessage]
          }
        }));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setAuthError(false);
    navigate('/');
  };

  const handleChatClick = async (chatId) => {
    setCurrentChatId(chatId);
    setSidebarOpen(false);
  };

  const currentChat = currentChatId ? chats[currentChatId] : null;
  const chatList = Object.values(chats).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  const DashboardView = () => {
    const [selectedProvincia, setSelectedProvincia] = useState('');
    const analysis = analyzeDataset(selectedProvincia);
    const provincias = [...new Set(datasetAgrobot.map(d => d.provincia))];

    const regionData = Object.entries(analysis.produccionPorRegion).map(([region, data]) => ({
      region,
      produccion: Math.round(data.produccion),
      superficie: Math.round(data.superficie),
      rendimiento: Math.round(data.rendimientoPromedio * 100) / 100,
      exportacion: Math.round(data.exportacion),
      productos: data.productosUnicos,
      ingresos: Math.round(data.ingresosTotales),
      eficiencia: Math.round(data.eficienciaExportacion * 100) / 100
    }));

    const topProductos = analysis.topProductos.rendimiento.slice(0, 8).map(([producto, data]) => ({
      producto: producto.length > 20 ? producto.substring(0, 17) + '...' : producto,
      rendimiento: Math.round(data.rendimiento),
      superficie: Math.round(data.superficie),
      exportacion: Math.round(data.peso_exportado),
      rendimientoPorHa: Math.round(data.rendimientoPorHa * 100) / 100,
      regiones: data.regionesPresente,
      rentabilidad: Math.round(data.rentabilidadPorHa)
    }));

    const rentabilidadData = analysis.topProductos.rentabilidad.slice(0, 6).map(([producto, data]) => ({
      producto: producto.length > 15 ? producto.substring(0, 12) + '...' : producto,
      rentabilidad: Math.round(data.rentabilidadPorHa),
      rendimiento: Math.round(data.rendimientoPorHa * 100) / 100
    }));

    const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#F97316', '#84CC16'];

    return (
      <div className="p-6 bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 min-h-screen">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
            Dashboard Nacional Agrícola
          </h2>
          <p className="text-gray-600">Análisis integral de la producción agrícola ecuatoriana</p>
        </div>
        <div className="mb-6">
          <label htmlFor="provincia" className="block text-sm font-medium text-gray-700 mb-2">
            Filtrar por Provincia
          </label>
          <select
            id="provincia"
            className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            value={selectedProvincia}
            onChange={(e) => setSelectedProvincia(e.target.value)}
          >
            <option value="">Todas las Provincias</option>
            {provincias.map(provincia => (
              <option key={provincia} value={provincia}>{provincia}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-green-500">
            <div className="flex items-center">
              <Leaf className="w-8 h-8 text-green-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Productos Monitoreados</p>
                <p className="text-2xl font-bold text-gray-900">{analysis.resumen.productos}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-blue-500">
            <div className="flex items-center">
              <MapPin className="w-8 h-8 text-blue-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Provincias</p>
                <p className="text-2xl font-bold text-gray-900">{analysis.resumen.provincias}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-purple-500">
            <div className="flex items-center">
              <BarChart3 className="w-8 h-8 text-purple-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Registros de Producción</p>
                <p className="text-2xl font-bold text-gray-900">{analysis.resumen.totalRegistros.toLocaleString()}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-orange-500">
            <div className="flex items-center">
              <TrendingUp className="w-8 h-8 text-orange-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Período de Datos</p>
                <p className="text-2xl font-bold text-gray-900">{analysis.resumen.rangoAnos}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h3 className="font-bold text-xl mb-4 text-gray-800">Producción por Región</h3>
            <ResponsiveContainer width="100%" height={350}>
              <ComposedChart data={regionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="region" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip formatter={(value, name) => [value.toLocaleString(), name]} />
                <Legend />
                <Bar yAxisId="left" dataKey="produccion" fill="#3B82F6" name="Producción (ton)">
                  {regionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
                <Line yAxisId="right" type="monotone" dataKey="rendimiento" stroke="#10B981" strokeWidth={3} name="Rendimiento (ton/ha)" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h3 className="font-bold text-xl mb-4 text-gray-800">Top Productos por Rendimiento</h3>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={topProductos} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="producto" type="category" width={100} />
                <Tooltip formatter={(value) => [value.toLocaleString(), "Rendimiento (ton)"]} />
                <Bar dataKey="rendimiento" fill="#10B981">
                  {topProductos.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h3 className="font-bold text-xl mb-4 text-gray-800">Análisis de Rentabilidad</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={rentabilidadData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="producto" />
                <YAxis />
                <Tooltip formatter={(value) => [`${value.toLocaleString()}`, "Rentabilidad (USD/ha)"]} />
                <Area type="monotone" dataKey="rentabilidad" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.6} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h3 className="font-bold text-xl mb-4 text-gray-800">Distribución de Superficie por Región</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={regionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ region, superficie }) => `${region}: ${superficie.toLocaleString()} ha`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="superficie"
                >
                  {regionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [value.toLocaleString(), "Superficie (ha)"]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    );
  };

  const AdvancedChartView = ({ chartData, message }) => {
    if (!chartData) return null;
    const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#F97316', '#84CC16'];
    return (
      <div className="mt-6 p-6 border rounded-xl bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 shadow-lg">
        <h3 className="font-bold text-xl mb-6 text-gray-800">
          📊 Análisis Visual de Datos {chartData.hasSpecificData ? `- "${chartData.query}"` : '- Vista General'}
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {chartData.regionData && chartData.regionData.length > 0 && (
            <div className="bg-white p-4 rounded-lg shadow">
              <h4 className="font-semibold mb-3 text-gray-700">Producción por Región</h4>
              <ResponsiveContainer width="100%" height={280}>
                <ComposedChart data={chartData.regionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="region" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip formatter={(value, name) => [value.toLocaleString(), name]} />
                  <Bar yAxisId="left" dataKey="produccion" fill="#3B82F6" name="Producción (ton)">
                    {chartData.regionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                  <Line yAxisId="right" type="monotone" dataKey="rendimientoPorHa" stroke="#10B981" strokeWidth={2} name="Rendimiento/ha" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )}
          {chartData.productoData && chartData.productoData.length > 0 && (
            <div className="bg-white p-4 rounded-lg shadow">
              <h4 className="font-semibold mb-3 text-gray-700">Análisis por Producto</h4>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData.productoData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="producto" />
                  <YAxis />
                  <Tooltip formatter={(value, name) => [value.toLocaleString(), name]} />
                  <Bar dataKey="produccion" fill="#10B981" name="Producción (ton)">
                    {chartData.productoData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
          {chartData.temporalData && chartData.temporalData.length > 1 && (
            <div className="bg-white p-4 rounded-lg shadow">
              <h4 className="font-semibold mb-3 text-gray-700">Tendencia Temporal</h4>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={chartData.temporalData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="año" />
                  <YAxis />
                  <Tooltip formatter={(value, name) => [value.toLocaleString(), name]} />
                  <Line type="monotone" dataKey="produccion" stroke="#3B82F6" strokeWidth={3} name="Producción (ton)" />
                  <Line type="monotone" dataKey="rendimientoPorHa" stroke="#10B981" strokeWidth={3} name="Rendimiento/ha" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          {chartData.provinciaData && chartData.provinciaData.length > 2 && (
            <div className="bg-white p-4 rounded-lg shadow">
              <h4 className="font-semibold mb-3 text-gray-700">Participación por Provincia</h4>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={chartData.provinciaData.slice(0, 6)}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ provincia, participacion }) => `${provincia}: ${participacion.toFixed(1)}%`}
                    outerRadius={90}
                    fill="#8884d8"
                    dataKey="participacion"
                  >
                    {chartData.provinciaData.slice(0, 6).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value.toFixed(1)}%`, "Participación"]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
        <div className="mt-6 bg-white p-6 rounded-lg shadow">
          <h4 className="font-semibold mb-4 text-gray-700">📈 Resumen Estadístico</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {chartData.regionData && chartData.regionData.length > 0 && (
              <>
                <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {chartData.regionData.reduce((sum, r) => sum + r.produccion, 0).toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-600">Toneladas Producidas</div>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {chartData.regionData.reduce((sum, r) => sum + r.superficie, 0).toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-600">Hectáreas Cultivadas</div>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {(chartData.regionData.reduce((sum, r) => sum + r.rendimientoPorHa, 0) / chartData.regionData.length).toFixed(2)}
                  </div>
                  <div className="text-sm text-gray-600">Rendimiento Promedio (ton/ha)</div>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">
                    ${(chartData.regionData.reduce((sum, r) => sum + r.ingresos, 0)).toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-600">Ingresos Estimados (USD)</div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  };

  const HelpModal = () => {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl max-h-[80vh] overflow-y-auto">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Centro de Ayuda</h2>
              <button
                onClick={() => setShowHelp(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-6">
              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="font-bold text-lg text-green-800 mb-2">Bienvenido a AgroBot Pro</h3>
                <p className="text-gray-700">
                  AgroBot Pro es tu asistente especializado en agricultura ecuatoriana. Utiliza inteligencia artificial para proporcionarte información actualizada sobre producción agrícola, análisis de cultivos y recomendaciones técnicas.
                </p>
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-900 mb-3">Cómo usar AgroBot Pro</h3>
                <div className="space-y-4">
                  <div className="flex items-start">
                    <div className="bg-blue-100 p-2 rounded-lg mr-3 mt-1">
                      <MessageSquare className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800">Realizar consultas</h4>
                      <p className="text-gray-600">
                        Escribe tus preguntas en el campo de texto en la parte inferior de la pantalla y presiona Enter o haz clic en el botón de enviar. Puedes preguntar sobre cultivos, producción, exportaciones, clima, y más.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <div className="bg-purple-100 p-2 rounded-lg mr-3 mt-1">
                      <BarChart3 className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800">Visualizar datos</h4>
                      <p className="text-gray-600">
                        AgroBot Pro puede generar gráficos y tablas para ayudarte a visualizar los datos agrícolas. Estos se mostrarán automáticamente cuando sean relevantes para tu consulta.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <div className="bg-yellow-100 p-2 rounded-lg mr-3 mt-1">
                      <Plus className="w-5 h-5 text-yellow-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800">Crear nuevas consultas</h4>
                      <p className="text-gray-600">
                        Haz clic en el botón "Nueva Consulta" en la barra lateral para comenzar una nueva conversación. Esto te permite organizar tus consultas por temas.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-900 mb-3">Ejemplos de consultas</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-gray-700 font-medium">"¿Cuáles son los cultivos más rentables en la región de la Sierra?"</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-gray-700 font-medium">"Comparación de producción de banano en las provincias de El Oro y Los Ríos"</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-gray-700 font-medium">"Recomendaciones para mejorar el rendimiento de café en la provincia de Loja"</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-gray-700 font-medium">"Tendencias de exportación de cacao en los últimos 5 años"</p>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-900 mb-3">Consejos para mejores resultados</h3>
                <ul className="list-disc pl-5 space-y-2 text-gray-600">
                  <li>Sé específico en tus preguntas. En lugar de "información sobre cultivos", pregunta "¿Cuál es el rendimiento promedio de maíz en la provincia de Tungurahua?"</li>
                  <li>Incluye detalles como regiones, provincias o períodos de tiempo cuando sea relevante.</li>
                  <li>Si necesitas comparaciones, indícalo claramente en tu consulta.</li>
                  <li>Para análisis de rentabilidad, menciona si estás interesado en costos, precios de mercado o márgenes de ganancia.</li>
                </ul>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-bold text-lg text-blue-800 mb-2">Soporte adicional</h3>
                <p className="text-gray-700">
                  Si necesitas ayuda adicional o tienes preguntas sobre cómo usar AgroBot Pro, no dudes en contactar a nuestro equipo de soporte a través de los canales oficiales.
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowHelp(false)}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const SettingsModal = () => {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Configuración</h2>
              <button
                onClick={() => setShowSettings(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-lg text-gray-900 mb-3">Preferencias de la cuenta</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-gray-800">Modo oscuro</h4>
                      <p className="text-gray-600 text-sm">Cambia entre el modo claro y oscuro</p>
                    </div>
                    <button
                      onClick={() => setDarkMode(!darkMode)}
                      className={`w-12 h-6 rounded-full flex items-center p-1 ${darkMode ? 'bg-green-600 justify-end' : 'bg-gray-300 justify-start'}`}
                    >
                      <div className="w-4 h-4 bg-white rounded-full"></div>
                    </button>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-900 mb-3">Notificaciones</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-gray-800">Alertas de producción</h4>
                      <p className="text-gray-600 text-sm">Recibe notificaciones sobre cambios en la producción</p>
                    </div>
                    <button className="w-12 h-6 rounded-full flex items-center p-1 bg-green-600 justify-end">
                      <div className="w-4 h-4 bg-white rounded-full"></div>
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-gray-800">Actualizaciones de mercado</h4>
                      <p className="text-gray-600 text-sm">Notificaciones sobre precios y tendencias</p>
                    </div>
                    <button className="w-12 h-6 rounded-full flex items-center p-1 bg-gray-300 justify-start">
                      <div className="w-4 h-4 bg-white rounded-full"></div>
                    </button>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-900 mb-3">Preferencias de datos</h3>
                <div className="space-y-3">
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Unidad de medida</h4>
                    <select className="w-full p-2 border rounded-lg">
                      <option>Métrico (kg, ha, L)</option>
                      <option>Imperial (lb, ac, gal)</option>
                    </select>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Moneda</h4>
                    <select className="w-full p-2 border rounded-lg">
                      <option>Dólar estadounidense (USD)</option>
                      <option>Euro (EUR)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end space-x-3">
              <button
                onClick={() => setShowSettings(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancelar
              </button>
              <button
                onClick={() => setShowSettings(false)}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
              >
                Guardar cambios
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={`flex h-screen ${darkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      <div className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 fixed md:relative inset-y-0 left-0 z-50 w-80 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-r transition-transform duration-300 ease-in-out`}>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-full p-2">
                <Sprout className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">AgroBot Pro</h1>
                <p className="text-xs text-gray-500">Experto en Agricultura Ecuatoriana</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-4 space-y-2">
            <button
              onClick={() => setShowDashboard(!showDashboard)}
              className="w-full flex items-center gap-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-4 py-3 rounded-lg font-semibold transition-all duration-200"
            >
              <BarChart3 className="w-5 h-5" />
              {showDashboard ? 'Ocultar Dashboard' : 'Dashboard Nacional'}
            </button>
            <button
              onClick={createNewChat}
              className="w-full flex items-center gap-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-3 rounded-lg font-semibold transition-all duration-200"
            >
              <Plus className="w-5 h-5" />
              Nueva Consulta
            </button>
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar consultas..."
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'}`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search className="absolute right-3 top-2.5 w-4 h-4 text-gray-400" />
            </div>
          </div>
          {authError && (
            <div className={`mx-4 mb-4 p-3 rounded-lg ${darkMode ? 'bg-red-900 border-red-700' : 'bg-red-50 border-red-200'} border`}>
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className={`w-4 h-4 ${darkMode ? 'text-red-400' : 'text-red-600'}`} />
                <span className="text-sm font-medium">Autenticación requerida</span>
              </div>
              <p className="text-xs text-gray-600">
                Para acceder a todas las funcionalidades, inicia sesión nuevamente.
              </p>
            </div>
          )}
          <div className={`mx-4 mb-4 p-3 rounded-lg ${darkMode ? 'bg-yellow-900 border-yellow-700' : 'bg-yellow-50 border-yellow-200'} border`}>
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className={`w-4 h-4 ${darkMode ? 'text-yellow-400' : 'text-yellow-600'}`} />
              <span className="text-sm font-medium">Especialización Agrícola</span>
            </div>
            <p className="text-xs text-gray-600">
              Experto en agricultura ecuatoriana con acceso a información actualizada de producción nacional.
            </p>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <h2 className="text-sm font-semibold text-gray-500 mb-3">Consultas Recientes</h2>
            <div className="space-y-2">
              {(searchQuery ? filteredChats : chatList).map(chat => (
                <div
                  key={chat.id}
                  className={`group relative p-3 rounded-lg cursor-pointer transition-all duration-200 ${
                    currentChatId === chat.id
                      ? 'bg-green-50 border-2 border-green-200'
                      : darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                  onClick={() => handleChatClick(chat.id)}
                >
                  <div className="flex items-start gap-3">
                    <MessageSquare className={`w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-0.5 flex-shrink-0`} />
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'} truncate`}>
                        {chat.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {chat.messages?.length || 0} mensajes
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteChat(chat.id);
                    }}
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-100 transition-all duration-200"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div className="p-4 border-t border-gray-200">
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-all duration-200"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center text-white font-semibold">
                  {userProfile.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="flex-1 text-left">
                  <p className="text-sm font-medium">{userProfile.name}</p>
                  <p className="text-xs text-gray-500">{userProfile.email}</p>
                </div>
                {showProfileMenu ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {showProfileMenu && (
                <div className={`absolute bottom-16 left-0 right-0 ${darkMode ? 'bg-gray-700' : 'bg-white'} border border-gray-200 rounded-lg shadow-lg p-2 z-10`}>
                  <button
                    onClick={() => {
                      setShowHelp(true);
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 transition-all duration-200"
                  >
                    <HelpCircle className="w-4 h-4" />
                    <span className="text-sm">Ayuda</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowSettings(true);
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 transition-all duration-200"
                  >
                    <Settings className="w-4 h-4" />
                    <span className="text-sm">Configuración</span>
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 transition-all duration-200"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm">Volver A Inicio</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="flex-1 flex flex-col">
        <div className="flex justify-between items-center p-4 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            {currentChat && (
              <h2 className="text-lg font-semibold truncate max-w-xs">{currentChat.title}</h2>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-all duration-200"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {showDashboard ? (
            <DashboardView />
          ) : currentChatId ? (
            <>
              {currentChat.messages.map((msg, index) => (
                <div key={msg.id || index} className={`mb-4 flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-3/4 p-3 rounded-lg ${msg.sender === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-900'}`}>
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    {msg.chartData && <AdvancedChartView chartData={msg.chartData} message={msg.text} />}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start mb-4">
                  <div className="bg-gray-200 text-gray-900 p-4 rounded-lg shadow-md flex items-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-green-500 mr-3"></div>
                    <div>
                      <p className="font-semibold">AgroBot Pro está analizando la información...</p>
                      <p className="text-sm text-gray-600">Estamos procesando los datos agrícolas para brindarte la mejor respuesta.</p>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full">
              <Sprout className="w-16 h-16 text-green-500 mb-4" />
              <h2 className="text-2xl font-bold mb-2">Bienvenido a AgroBot Pro</h2>
              <p className="text-gray-600 text-center max-w-md mb-8">
                Tu asistente especializado en agricultura ecuatoriana. Obtén información actualizada sobre producción agrícola, análisis de cultivos y recomendaciones técnicas.
              </p>
              <button
                onClick={createNewChat}
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-200"
              >
                Comenzar nueva consulta
              </button>
            </div>
          )}
        </div>
        <div className="p-4 border-t border-gray-200">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <textarea
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'}`}
                placeholder="Escribe tu mensaje sobre agricultura ecuatoriana..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                rows={1}
                style={{ resize: 'none' }}
              />
            </div>
            <button
              onClick={sendMessage}
              disabled={isLoading}
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white p-3 rounded-lg transition-all duration-200 disabled:opacity-50"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
      {showHelp && <HelpModal />}
      {showSettings && <SettingsModal />}
    </div>
  );
};

export default ChatBot;
