import { Link } from 'react-router-dom';
import { Leaf, Thermometer, Droplets, Sun, Wifi, ArrowRight, CheckCircle2 } from 'lucide-react';

const FEATURES = [
  { icon: Thermometer, label: 'Temperatura en tiempo real', color: 'text-brand-red' },
  { icon: Droplets, label: 'Control de humedad inteligente', color: 'text-blue-400' },
  { icon: Sun, label: 'Monitoreo de luz solar', color: 'text-brand-yellow' },
  { icon: Wifi, label: 'Conectividad IoT avanzada', color: 'text-brand-green' },
];

const STATS = [
  { value: '99.9%', label: 'Uptime garantizado' },
  { value: '< 1s', label: 'Latencia de datos' },
  { value: '24/7', label: 'Monitoreo continuo' },
  { value: 'IA', label: 'Asistente integrado' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-dark-900 flex flex-col overflow-x-hidden">
      {/* Navbar */}
      <nav className="sticky top-0 z-20 bg-dark-900 bg-opacity-90 backdrop-blur-sm border-b border-dark-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-brand-green to-teal-600 rounded-xl flex items-center justify-center shadow-neon-green">
              <Leaf className="w-4 h-4 text-dark-900" />
            </div>
            <span className="font-bold text-gray-100">Smart Greenhouse</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-secondary py-2 px-4 text-sm">
              Iniciar Sesión
            </Link>
            <Link to="/register" className="btn-primary py-2 px-4 text-sm">
              Registrarse
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative flex-1 flex items-center justify-center px-4 py-24 overflow-hidden">
        {/* Background glow orbs */}
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-brand-green opacity-5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-20 right-1/4 w-80 h-80 bg-teal-500 opacity-5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 right-1/3 w-64 h-64 bg-brand-yellow opacity-3 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-green-800 bg-green-900 bg-opacity-30 text-brand-green text-xs font-semibold mb-8 animate-fade-in">
            <span className="w-1.5 h-1.5 bg-brand-green rounded-full animate-pulse" />
            Plataforma IoT de próxima generación
          </div>

          {/* Title */}
          <h1 className="text-4xl sm:text-6xl font-extrabold text-gray-100 mb-6 leading-tight animate-fade-in animate-delay-100">
            Tu invernadero,{' '}
            <span className="gradient-text">inteligente</span>
            {' '}y conectado
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in animate-delay-200">
            Monitorea temperatura, humedad, suelo y luz en tiempo real. 
            Recibe alertas inteligentes y consulta a tu asistente IA para optimizar cada cosecha.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-fade-in animate-delay-300">
            <Link to="/register" id="hero-cta-btn" className="btn-primary flex items-center gap-2 text-base px-8 py-4">
              Empezar gratis
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/login" className="btn-secondary flex items-center gap-2 text-base px-8 py-4">
              Ver demo
            </Link>
          </div>

          {/* Features grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16 animate-fade-in animate-delay-500">
            {FEATURES.map(({ icon: Icon, label, color }) => (
              <div key={label} className="glass-card p-4 flex flex-col items-center gap-3 text-center">
                <Icon className={`w-7 h-7 ${color}`} />
                <p className="text-xs text-gray-400 font-medium leading-tight">{label}</p>
              </div>
            ))}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map(({ value, label }) => (
              <div key={label} className="text-center">
                <p className="text-3xl font-extrabold gradient-text">{value}</p>
                <p className="text-xs text-gray-500 mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 px-4 border-t border-dark-700">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-100 mb-4">¿Por qué Smart Greenhouse?</h2>
          <p className="text-gray-400 text-center mb-12 max-w-xl mx-auto">
            Diseñado para agricultores modernos que quieren maximizar su productividad con tecnología de punta.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { title: 'Alertas tempranas', desc: 'Recibe notificaciones antes de que los problemas afecten tus cultivos.' },
              { title: 'IA predictiva', desc: 'Nuestro modelo aprende de tus cultivos y predice necesidades futuras.' },
              { title: 'Multi-cultivo', desc: 'Gestiona múltiples cultivos simultáneamente desde un solo panel.' },
              { title: 'Datos históricos', desc: 'Analiza tendencias y mejora tu técnica con datos de cada cosecha.' },
            ].map(({ title, desc }) => (
              <div key={title} className="glass-card-hover p-6 flex gap-4">
                <CheckCircle2 className="w-6 h-6 text-brand-green flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-gray-100 font-semibold mb-1">{title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-20 px-4 bg-gradient-to-b from-dark-900 to-dark-800 border-t border-dark-700 text-center">
        <h2 className="text-3xl font-bold text-gray-100 mb-4">¿Listo para comenzar?</h2>
        <p className="text-gray-400 mb-8">Únete a los agricultores que ya optimizan sus cultivos con IA.</p>
        <Link to="/register" className="btn-primary inline-flex items-center gap-2 text-base px-10 py-4">
          Crear cuenta gratis
          <ArrowRight className="w-5 h-5" />
        </Link>
      </section>

      {/* Footer */}
      <footer className="bg-dark-800 border-t border-dark-700 py-6 px-4 text-center">
        <p className="text-xs text-gray-600">
          © 2026 Smart Greenhouse Monitoring · Proyecto de Grado
        </p>
      </footer>
    </div>
  );
}
