import React from 'react';
import { Logo } from '../components/Logo';
import { ShoppingBag, Smartphone, MessageCircle, Instagram, MapPin, Clock, ExternalLink, Bot, Sparkles } from 'lucide-react';
import { useCart, WHATSAPP_PHONE } from '../context/CartContext';

interface HubPageProps {
  onNavigate: (route: 'hub' | 'carta' | 'delivery') => void;
}

export const HubPage: React.FC<HubPageProps> = ({ onNavigate }) => {
  const { setIsMozoOpen } = useCart();

  const primaryLinks = [
    {
      id: 'hub-link-pedido',
      title: 'Hacé tu pedido',
      subtitle: 'Delivery / Takeaway',
      icon: ShoppingBag,
      onClick: () => onNavigate('delivery'),
    },
    {
      id: 'hub-link-carta',
      title: 'Carta Digital & Mozo IA',
      subtitle: 'Estás en el Bar',
      icon: Smartphone,
      onClick: () => onNavigate('carta'),
    },
    {
      id: 'hub-link-instagram',
      title: 'Seguinos en Instagram',
      subtitle: '@casabunker.cba',
      icon: Instagram,
      href: 'https://instagram.com/casabunker.cba',
    },
    {
      id: 'hub-link-whatsapp',
      title: 'Contacto directo',
      subtitle: 'WhatsApp',
      icon: MessageCircle,
      href: `https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent('¡Hola Casa Búnker! Me gustaría hacer una consulta.')}`,
    },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-between px-4 py-8 max-w-md mx-auto">
      {/* Top Brand Header */}
      <div className="flex flex-col items-center text-center w-full mb-6">
        {/* Logo Badge */}
        <div className="mb-3 hover:scale-105 transition-transform duration-300">
          <Logo size="lg" />
        </div>

        {/* Brand Name */}
        <h1 className="font-serif-brand text-3xl font-extrabold text-[#284233] tracking-tight mb-1">
          Casa Bunker
        </h1>

        {/* Slogan Subtitle */}
        <p className="text-xs sm:text-sm text-[#635B4F] font-medium max-w-xs leading-relaxed">
          Bar & Cafetería | Del café de especialidad a la previa
        </p>
      </div>

      {/* Primary Action Buttons (Warm Caramel Palette #BA7738) */}
      <div className="w-full space-y-3 mb-6">
        {primaryLinks.map((link) => {
          const Icon = link.icon;

          if (link.onClick) {
            return (
              <button
                key={link.id}
                id={link.id}
                onClick={link.onClick}
                className="w-full p-3.5 sm:p-4 rounded-2xl bg-[#BA7738] hover:bg-[#A8682D] text-white text-left transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.99] flex items-center gap-3.5 group cursor-pointer"
              >
                <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center text-white shrink-0 group-hover:bg-white/30 transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="font-bold text-sm sm:text-base text-white block leading-tight">
                    {link.title}
                  </span>
                  <span className="text-xs text-white/80 block mt-0.5 font-normal">
                    {link.subtitle}
                  </span>
                </div>
              </button>
            );
          }

          return (
            <a
              key={link.id}
              id={link.id}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full p-3.5 sm:p-4 rounded-2xl bg-[#BA7738] hover:bg-[#A8682D] text-white text-left transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.99] flex items-center gap-3.5 group cursor-pointer"
            >
              <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center text-white shrink-0 group-hover:bg-white/30 transition-colors">
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="font-bold text-sm sm:text-base text-white block leading-tight">
                  {link.title}
                </span>
                <span className="text-xs text-white/80 block mt-0.5 font-normal">
                  {link.subtitle}
                </span>
              </div>
            </a>
          );
        })}
      </div>

      {/* Búnker Bot Virtual Waiter Interactive Promo */}
      <div className="w-full p-3.5 rounded-2xl bg-[#F6EFE5] border border-[#DFD5C6] mb-4 flex items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="relative p-2.5 rounded-xl bg-[#284233] text-white shrink-0 shadow-sm">
            <Bot className="w-5 h-5 text-[#EFE6D8]" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
          </div>
          <div>
            <h4 className="font-bold text-xs sm:text-sm text-[#284233]">
              Búnker Bot • Mozo IA
            </h4>
            <p className="text-[11px] text-[#635B4F]">
              Asesor gastronómico, maridajes y pedidos rápidos.
            </p>
          </div>
        </div>
        <button
          onClick={() => setIsMozoOpen(true)}
          className="px-3 py-1.5 rounded-xl bg-[#284233] hover:bg-[#1E3327] text-white font-bold text-xs shrink-0 transition-all shadow-sm active:scale-95"
        >
          Hablar
        </button>
      </div>

      {/* HORARIOS CARD (Matches screenshot) */}
      <div className="w-full p-4 rounded-2xl bg-[#F8F4EC] border border-[#DFD5C6] mb-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3 text-[#284233]">
          <Clock className="w-4 h-4 text-[#284233]" />
          <h3 className="font-extrabold text-xs tracking-wider uppercase">
            HORARIOS
          </h3>
        </div>

        <div className="space-y-2 text-xs text-[#284233]">
          <div className="flex items-center justify-between border-b border-[#DFD5C6]/60 pb-1.5">
            <span className="font-medium text-[#4A4338]">Domingo a Miércoles</span>
            <span className="font-bold font-mono">08:00 – 02:00</span>
          </div>
          <div className="flex items-center justify-between pt-0.5">
            <span className="font-medium text-[#4A4338]">Jueves a Sábado y feriados</span>
            <span className="font-bold font-mono">08:00 – 04:00</span>
          </div>
        </div>
      </div>

      {/* UBICACIÓN CARD (Matches screenshot with interactive map and 'Cómo llegar' button) */}
      <div className="w-full rounded-2xl bg-[#F8F4EC] border border-[#DFD5C6] overflow-hidden mb-6 shadow-sm">
        <div className="p-4 pb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#284233]">
            <MapPin className="w-4 h-4 text-[#284233]" />
            <h3 className="font-extrabold text-xs tracking-wider uppercase">
              UBICACIÓN
            </h3>
          </div>
          <a
            href="https://maps.google.com/?q=Poeta+Lugones+412+Nueva+Cordoba"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-semibold text-[#BA7738] hover:text-[#A8682D] flex items-center gap-1 transition-colors"
          >
            <span>Abrir en Maps</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* Interactive Street Map Preview */}
        <div className="relative w-full h-44 bg-[#E4DDD1] border-y border-[#DFD5C6] overflow-hidden">
          <iframe
            title="Ubicación Casa Búnker Córdoba"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3404.664426543886!2d-64.1848529!3d-31.4233306!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9432a285a73e5bf7%3A0x6b87664a7c8e9f0!2sPoeta%20Lugones%20412%2C%20X5000%20C%C3%B3rdoba!5e0!3m2!1ses!2sar!4v1700000000000!5m2!1ses!2sar"
            className="w-full h-full border-0 grayscale-[20%] contrast-[1.05]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        {/* 'Cómo llegar' Full Width Forest Green Button */}
        <div className="p-3 bg-[#F8F4EC]">
          <a
            href="https://maps.google.com/?q=Poeta+Lugones+412+Nueva+Cordoba"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-4 rounded-xl bg-[#284233] hover:bg-[#1E3327] text-white text-xs font-extrabold flex items-center justify-center gap-2 transition-all duration-200 shadow-sm active:scale-98"
          >
            <span>Cómo llegar</span>
          </a>
        </div>
      </div>

      {/* Footer copyright */}
      <footer className="w-full text-center pb-2">
        <p className="text-xs text-[#7A7062]">
          © Casa Bunker - Todos los derechos reservados
        </p>
      </footer>
    </div>
  );
};

