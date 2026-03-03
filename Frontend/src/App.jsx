const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
import { Send, Bot, User, Settings, AlertTriangle, Clock, BarChart3, Activity, Zap, ShieldCheck } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';

const mockChartData = [
  { name: 'Lun', hours: 8.5, fuel: 85 },
  { name: 'Mar', hours: 7.2, fuel: 72 },
  { name: 'Mie', hours: 9.0, fuel: 90 },
  { name: 'Jue', hours: 6.8, fuel: 65 },
  { name: 'Vie', hours: 8.2, fuel: 78 },
  { name: 'Sab', hours: 4.5, fuel: 45 },
  { name: 'Dom', hours: 2.1, fuel: 30 },
];

const sensorData = [
  { id: 'T-102', name: 'Temp Motor', value: '92.5 °C', status: 'critical' },
  { id: 'P-504', name: 'Presión Hidr.', value: '2500 PSI', status: 'normal' },
  { id: 'F-201', name: 'Flujo Comb.', value: '12.4 L/h', status: 'normal' },
];

const App = () => {
  const [messages, setMessages] = useState([
    { role: 'bot', content: 'Hola, soy tu asistente de AlfredCorp. ¿En qué puedo ayudarte con la maquinaria hoy?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState('chat');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/chat`, { message: input });
      setMessages(prev => [...prev, { role: 'bot', content: response.data.response }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'bot', content: 'Lo siento, hubo un error al procesar tu solicitud. Verifica tu conexión o API Key.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-layout">
      <nav className="glass-panel" style={{ marginBottom: '30px', padding: '15px 25px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 15px rgba(245, 158, 11, 0.4)' }}>
            <Zap size={24} color="#000" />
          </div>
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.5px' }}>AlfredCorp <span style={{ color: '#f59e0b' }}>AI</span></h2>
            <p style={{ fontSize: '0.7rem', opacity: 0.5, textTransform: 'uppercase', fontWeight: 700 }}>Fleet Management System</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={() => setView('chat')} className={`nav-link ${view === 'chat' ? 'active' : ''}`}>Chat Asistente</button>
          <button onClick={() => setView('dashboard')} className={`nav-link ${view === 'dashboard' ? 'active' : ''}`}>Panel de Control</button>
        </div>
      </nav>

      {view === 'chat' ? (
        <div className="chat-container glass-panel">
          <div className="chat-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`message ${msg.role}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontSize: '0.75rem', fontWeight: 700, opacity: 0.6 }}>
                  {msg.role === 'bot' ? <Bot size={14} /> : <User size={14} />}
                  {msg.role === 'bot' ? 'ALFRED AI' : 'OPERADOR'}
                </div>
                {msg.content}
              </div>
            ))}
            {loading && (
              <div className="message bot" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <Activity size={16} className="animate-pulse" /> Analizando datos...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          <div className="input-area">
            <input
              type="text"
              placeholder="Escribe tu consulta sobre la maquinaria..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            />
            <button className="btn-primary" onClick={handleSend} disabled={loading}>
              <Send size={20} />
            </button>
          </div>
        </div>
      ) : (
        <div className="dashboard-content">
          {/* Top Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '25px', marginBottom: '30px' }}>
            <div className="glass-panel stat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                <span style={{ padding: '8px', background: 'rgba(245,158,11,0.1)', borderRadius: '10px', color: '#f59e0b' }}><Clock size={20} /></span>
                <span style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 700 }}>+12% vs week</span>
              </div>
              <h3 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '5px' }}>Horas Totales</h3>
              <p style={{ fontSize: '2.2rem', fontWeight: 800 }}>184.5 <span style={{ fontSize: '1rem', opacity: 0.4 }}>hrs</span></p>
            </div>

            <div className="glass-panel stat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                <span style={{ padding: '8px', background: 'rgba(56,189,248,0.1)', borderRadius: '10px', color: '#38bdf8' }}><Activity size={20} /></span>
                <span style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 700 }}>All Systems Go</span>
              </div>
              <h3 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '5px' }}>Sensores Activos</h3>
              <p style={{ fontSize: '2.2rem', fontWeight: 800 }}>42 <span style={{ fontSize: '1rem', opacity: 0.4 }}>online</span></p>
            </div>

            <div className="glass-panel stat-card" style={{ borderLeft: '4px solid var(--danger)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                <span style={{ padding: '8px', background: 'rgba(239,68,68,0.1)', borderRadius: '10px', color: '#ef4444' }}><AlertTriangle size={20} /></span>
                <span style={{ fontSize: '0.8rem', color: '#ef4444', fontWeight: 700 }}>Action Required</span>
              </div>
              <h3 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '5px' }}>Alertas Críticas</h3>
              <p style={{ fontSize: '2.2rem', fontWeight: 800 }}>03 <span style={{ fontSize: '1rem', opacity: 0.4 }}>incidencias</span></p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '25px' }}>
            {/* Main Chart */}
            <div className="glass-panel" style={{ padding: '30px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><BarChart3 size={20} color="#f59e0b" /> Rendimiento Semanal</h3>
                <select className="glass-panel" style={{ padding: '5px 15px', border: '1px solid var(--glass-border)', background: 'transparent', color: 'white', borderRadius: '8px' }}>
                  <option>Últimos 7 días</option>
                  <option>Últimos 30 días</option>
                </select>
              </div>
              <div style={{ width: '100%', height: '300px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={mockChartData}>
                    <defs>
                      <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                    <YAxis stroke="var(--text-muted)" fontSize={12} />
                    <Tooltip
                      contentStyle={{ background: '#1e293b', border: '1px solid var(--glass-border)', borderRadius: '12px' }}
                      itemStyle={{ color: '#f59e0b' }}
                    />
                    <Area type="monotone" dataKey="hours" stroke="#f59e0b" fillOpacity={1} fill="url(#colorHours)" strokeWidth={3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Side sensor list */}
            <div className="glass-panel" style={{ padding: '30px' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '25px' }}><ShieldCheck size={20} color="#10b981" /> Estado de Sensores</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {sensorData.map(sensor => (
                  <div key={sensor.id} className="glass-panel" style={{ padding: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <p style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '2px' }}>{sensor.id} - {sensor.name}</p>
                      <span className={`status-indicator ${sensor.status === 'normal' ? 'status-online' : 'status-alert'}`}></span>
                      <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>{sensor.status.toUpperCase()}</span>
                    </div>
                    <p style={{ fontWeight: 800, color: sensor.status === 'critical' ? 'var(--danger)' : 'white' }}>{sensor.value}</p>
                  </div>
                ))}
                <button className="nav-link" style={{ width: '100%', fontSize: '0.8rem', marginTop: '10px' }}>Ver todos los sensores →</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
