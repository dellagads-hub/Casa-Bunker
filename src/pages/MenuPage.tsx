import React, { useState, useMemo, useEffect, useRef } from 'react';
import { CATEGORIES, MENU_ITEMS } from '../data/menuData';
import { MenuItem, CategoryInfo } from '../types';
import { ProductCard } from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import {
  Search,
  X,
  Bot,
  Sparkles,
  Filter,
  ShoppingBag,
  Coffee,
  Beer,
  Pizza,
  Utensils,
  Sandwich,
  Beef,
  Cookie,
  Wine,
  CupSoda,
  Flame,
  PlusCircle,
  ArrowRight,
  ArrowUp,
  Hash,
  Layers
} from 'lucide-react';

interface MenuPageProps {
  onNavigate: (route: 'hub' | 'carta' | 'delivery') => void;
}

export const MenuPage: React.FC<MenuPageProps> = ({ onNavigate }) => {
  const { totalCount, totalPrice, setIsCartOpen, setIsMozoOpen, orderDetails, updateOrderDetails } = useCart();

  const [activeCategoryId, setActiveCategoryId] = useState<string>('promos');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilterTag, setActiveFilterTag] = useState<string>('TODOS');
  const [showBackToTop, setShowBackToTop] = useState(false);

  const categoryTabsRef = useRef<HTMLDivElement>(null);
  const isClickScrolling = useRef(false);

  const formatPrice = (val: number) => `$ ${val.toLocaleString('es-AR')}`;

  // Filter items globally based on Search query & Tag filters
  const filteredItems = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      // Search query across name, description, category, subcategory, tags
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesName = item.nombre.toLowerCase().includes(query);
        const matchesDesc = item.descripcion?.toLowerCase().includes(query) || false;
        const matchesCat = item.categoria.toLowerCase().includes(query);
        const matchesSub = item.subcategoria?.toLowerCase().includes(query) || false;
        const matchesTags = item.tags?.some((t) => t.toLowerCase().includes(query)) || false;

        if (!(matchesName || matchesDesc || matchesCat || matchesSub || matchesTags)) {
          return false;
        }
      }

      // Filter by active tag
      if (activeFilterTag === 'SIN_TACC') {
        const hasTaccTag = item.tags?.some((t) => t.toLowerCase().includes('tacc') || t.toLowerCase().includes('keto'));
        if (!hasTaccTag) return false;
      }
      if (activeFilterTag === 'VEGETARIANO') {
        const hasVegTag = item.tags?.some((t) => t.toLowerCase().includes('vegetariano') || t.toLowerCase().includes('vegano'));
        if (!hasVegTag) return false;
      }
      if (activeFilterTag === 'PROMOS') {
        const isPromo = item.categoria === 'HAPPY HOUR & PROMOS' || item.tags?.some((t) => t.toLowerCase().includes('promo'));
        if (!isPromo) return false;
      }
      if (activeFilterTag === 'POPULARES') {
        const isPop = item.destacado || item.tags?.some((t) => t.toLowerCase().includes('popular') || t.toLowerCase().includes('favorito'));
        if (!isPop) return false;
      }

      return true;
    });
  }, [searchQuery, activeFilterTag]);

  // Group filtered items by Category and Subcategory
  const structuredMenu = useMemo(() => {
    return CATEGORIES.map((category) => {
      // Find all items in this category that match filters
      const categoryItems = filteredItems.filter((item) => item.categoria === category.nombre);

      // Determine subcategories for this category
      const subcategoryNames = category.subcategorias || [];

      // Group items by their subcategory in order
      const subcategoriesGrouped = subcategoryNames.map((subName) => {
        const itemsInSub = categoryItems.filter((item) => item.subcategoria === subName);
        return {
          subcategoria: subName,
          items: itemsInSub,
        };
      }).filter((sub) => sub.items.length > 0);

      // Also handle any items without explicit subcategory or not matched
      const itemsWithoutSub = categoryItems.filter(
        (item) => !item.subcategoria || !subcategoryNames.includes(item.subcategoria)
      );

      if (itemsWithoutSub.length > 0) {
        subcategoriesGrouped.push({
          subcategoria: 'VARIEDADES',
          items: itemsWithoutSub,
        });
      }

      return {
        ...category,
        totalItemsCount: categoryItems.length,
        subcategories: subcategoriesGrouped,
      };
    }).filter((cat) => cat.totalItemsCount > 0);
  }, [filteredItems]);

  // Scroll listener for back-to-top button & active category observer
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);

      if (isClickScrolling.current) return;

      // Find which category section is currently most visible in viewport
      const categorySections = CATEGORIES.map((c) => document.getElementById(`cat-section-${c.id}`)).filter(Boolean);
      
      const scrollPosition = window.scrollY + 180; // Offset below sticky headers

      for (let i = categorySections.length - 1; i >= 0; i--) {
        const section = categorySections[i];
        if (section && section.offsetTop <= scrollPosition) {
          const catId = section.id.replace('cat-section-', '');
          setActiveCategoryId(catId);

          // Scroll active category tab into view in horizontal container
          const activeTabEl = document.getElementById(`cat-tab-${catId}`);
          if (activeTabEl && categoryTabsRef.current) {
            activeTabEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
          }
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToCategory = (catId: string) => {
    isClickScrolling.current = true;
    setActiveCategoryId(catId);

    const sectionEl = document.getElementById(`cat-section-${catId}`);
    if (sectionEl) {
      const headerOffset = 135;
      const elementPosition = sectionEl.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }

    setTimeout(() => {
      isClickScrolling.current = false;
    }, 800);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Render Icon for category tabs & headers
  const renderCategoryIcon = (iconName: string, className = 'w-4 h-4') => {
    switch (iconName) {
      case 'Flame': return <Flame className={className} />;
      case 'Coffee': return <Coffee className={className} />;
      case 'Cookie': return <Cookie className={className} />;
      case 'Sandwich': return <Sandwich className={className} />;
      case 'Utensils': return <Utensils className={className} />;
      case 'Beef': return <Beef className={className} />;
      case 'Pizza': return <Pizza className={className} />;
      case 'Sparkles': return <Sparkles className={className} />;
      case 'Beer': return <Beer className={className} />;
      case 'GlassWater': return <CupSoda className={className} />;
      case 'Wine': return <Wine className={className} />;
      case 'CupSoda': return <CupSoda className={className} />;
      case 'PlusCircle': return <PlusCircle className={className} />;
      default: return <Sparkles className={className} />;
    }
  };

  return (
    <div className="min-h-screen pb-32">
      {/* Top Sticky Bar: Search + Quick Tag Filters + Horizontal Category Navigator */}
      <div className="sticky top-16 z-30 bg-[#EFE6D8]/95 backdrop-blur-md border-b border-[#DFD5C6] shadow-sm">
        {/* Search & Tag Filters */}
        <div className="px-4 pt-3 pb-2 max-w-5xl mx-auto space-y-2.5">
          {/* Search Input */}
          <div className="relative flex items-center">
            <Search className="absolute left-3.5 w-4 h-4 text-[#7A7062] pointer-events-none" />
            <input
              id="menu-search-input"
              type="text"
              placeholder="Buscar en la carta (ej: Papas, Flat White, IPA, Burger, Sin TACC)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-9 py-2 text-xs sm:text-sm bg-white border border-[#DFD5C6] focus:border-[#BA7738] rounded-xl text-[#284233] placeholder-[#7A7062] outline-none transition-colors shadow-xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 p-1 text-[#7A7062] hover:text-[#284233]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Tag Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              onClick={() => setActiveFilterTag('TODOS')}
              className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all shadow-xs ${
                activeFilterTag === 'TODOS'
                  ? 'bg-[#284233] text-white'
                  : 'bg-white text-[#4A4338] border border-[#DFD5C6] hover:border-[#BA7738]'
              }`}
            >
              Toda la Carta ({filteredItems.length})
            </button>
            <button
              onClick={() => setActiveFilterTag('PROMOS')}
              className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1 shadow-xs ${
                activeFilterTag === 'PROMOS'
                  ? 'bg-[#BA7738] text-white'
                  : 'bg-white text-[#BA7738] border border-[#BA7738]/50 hover:bg-[#BA7738]/10'
              }`}
            >
              <Flame className="w-3 h-3" /> Promos & Happy Hour
            </button>
            <button
              onClick={() => setActiveFilterTag('POPULARES')}
              className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1 shadow-xs ${
                activeFilterTag === 'POPULARES'
                  ? 'bg-[#284233] text-white'
                  : 'bg-white text-[#4A4338] border border-[#DFD5C6] hover:border-[#284233]'
              }`}
            >
              <Sparkles className="w-3 h-3 text-[#BA7738]" /> Populares
            </button>
            <button
              onClick={() => setActiveFilterTag('SIN_TACC')}
              className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all shadow-xs ${
                activeFilterTag === 'SIN_TACC'
                  ? 'bg-[#BA7738] text-white'
                  : 'bg-white text-[#4A4338] border border-[#DFD5C6] hover:border-[#BA7738]'
              }`}
            >
              🌾 Sin TACC / Keto
            </button>
            <button
              onClick={() => setActiveFilterTag('VEGETARIANO')}
              className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all shadow-xs ${
                activeFilterTag === 'VEGETARIANO'
                  ? 'bg-emerald-800 text-white'
                  : 'bg-white text-[#4A4338] border border-[#DFD5C6] hover:border-emerald-700'
              }`}
            >
              🌱 Vegetariano
            </button>
          </div>
        </div>

        {/* Horizontal Category Navigation Bar (Sticky scroll links) */}
        <div className="border-t border-[#DFD5C6] bg-[#E8DEC9]/80 py-2.5 px-4">
          <div
            ref={categoryTabsRef}
            className="max-w-5xl mx-auto flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth"
          >
            {CATEGORIES.map((cat) => {
              const isSelected = cat.id === activeCategoryId;
              const categoryMatch = structuredMenu.find((m) => m.id === cat.id);
              const itemCount = categoryMatch ? categoryMatch.totalItemsCount : 0;

              return (
                <button
                  key={cat.id}
                  id={`cat-tab-${cat.id}`}
                  onClick={() => scrollToCategory(cat.id)}
                  disabled={itemCount === 0}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all shrink-0 shadow-xs ${
                    itemCount === 0
                      ? 'opacity-40 cursor-not-allowed bg-[#EFE6D8] text-[#7A7062]'
                      : isSelected
                      ? 'bg-[#284233] text-white border border-[#284233]'
                      : 'bg-white text-[#4A4338] border border-[#DFD5C6] hover:border-[#284233] hover:text-[#284233]'
                  }`}
                >
                  <span className={isSelected ? 'text-[#EFE6D8]' : 'text-[#BA7738]'}>
                    {renderCategoryIcon(cat.iconName, 'w-3.5 h-3.5')}
                  </span>
                  <span>{cat.nombre}</span>
                  {itemCount > 0 && (
                    <span
                      className={`px-1.5 py-0.2 text-[9px] rounded-full font-bold ${
                        isSelected
                          ? 'bg-[#BA7738] text-white'
                          : 'bg-[#EFE6D8] text-[#284233]'
                      }`}
                    >
                      {itemCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Continuous Scroll Content Section */}
      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-12">
        {/* Table & Status Info Bar */}
        <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white border border-[#DFD5C6] shadow-xs">
          <div className="flex items-center gap-2 text-xs text-[#635B4F]">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            <span>
              {searchQuery
                ? `Mostrando ${filteredItems.length} resultados para "${searchQuery}"`
                : `Carta Completa • Ordenada por Categorías y Subcategorías`}
            </span>
          </div>

          <button
            onClick={() => {
              const table = prompt('Ingresa tu número de mesa:', orderDetails.tableNumber || '');
              if (table !== null) {
                updateOrderDetails({ tableNumber: table, orderType: table ? 'mesa' : orderDetails.orderType });
              }
            }}
            className="px-3 py-1.5 rounded-xl bg-[#284233]/10 hover:bg-[#284233]/20 border border-[#284233]/30 text-[#284233] text-xs font-bold transition-colors flex items-center gap-1.5"
          >
            <span>{orderDetails.tableNumber ? `Mesa #${orderDetails.tableNumber}` : '+ Asignar Mesa'}</span>
          </button>
        </div>

        {/* Empty State when no items match filters */}
        {structuredMenu.length === 0 ? (
          <div className="py-20 text-center rounded-2xl bg-white border border-[#DFD5C6] p-8 shadow-sm">
            <p className="text-base text-[#284233] mb-2 font-bold">
              No encontramos productos que coincidan con tu búsqueda.
            </p>
            <p className="text-xs text-[#635B4F] mb-6">
              Prueba con otro término (ej: "Papas", "Corona", "Croissant", "Vino") o limpia los filtros.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveFilterTag('TODOS');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#284233] hover:bg-[#1E3327] text-white text-xs font-bold transition-all shadow-sm"
            >
              Restablecer Filtros de Carta
            </button>
          </div>
        ) : (
          /* Continuous Categories and Subcategories Sections */
          structuredMenu.map((category) => (
            <section
              key={category.id}
              id={`cat-section-${category.id}`}
              className="scroll-mt-40 space-y-6 pt-2"
            >
              {/* ======================================================== */}
              {/* CATEGORY HEADER BANNER */}
              {/* ======================================================== */}
              <div className="relative p-4 sm:p-5 rounded-2xl bg-white border border-[#DFD5C6] shadow-sm overflow-hidden">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-[#284233] text-white shadow-xs">
                      {renderCategoryIcon(category.iconName, 'w-6 h-6')}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#BA7738]">
                          Categoría
                        </span>
                        {category.badge && (
                          <span className="px-2 py-0.2 text-[9px] font-extrabold bg-[#BA7738] text-white rounded-md">
                            {category.badge}
                          </span>
                        )}
                      </div>
                      <h2 className="font-serif-brand text-xl sm:text-2xl font-bold text-[#284233] tracking-tight">
                        {category.nombre}
                      </h2>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="px-3 py-1 rounded-full bg-[#F6EFE5] border border-[#DFD5C6] text-xs font-bold text-[#284233]">
                      {category.totalItemsCount} {category.totalItemsCount === 1 ? 'producto' : 'productos'}
                    </span>
                  </div>
                </div>
              </div>

              {/* ======================================================== */}
              {/* SUBCATEGORIES LIST & PRODUCTS GRID */}
              {/* ======================================================== */}
              <div className="space-y-8 pl-0 sm:pl-2">
                {category.subcategories.map((sub, subIndex) => (
                  <div key={sub.subcategoria} className="space-y-4">
                    {/* SUBCATEGORY TITLE HEADER (e.g. 1. Happy Hours, 2. Promos / 1. Papas, 2. Picadas) */}
                    <div className="flex items-center justify-between gap-3 pb-2 border-b border-[#DFD5C6]">
                      <div className="flex items-center gap-2.5">
                        <span className="flex items-center justify-center w-6 h-6 rounded-lg bg-[#284233] text-white text-xs font-extrabold shadow-xs">
                          {subIndex + 1}
                        </span>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-[#7A7062] tracking-wider block">
                            Subcategoría
                          </span>
                          <h3 className="font-serif-brand text-base sm:text-lg font-bold text-[#284233] tracking-tight">
                            {sub.subcategoria}
                          </h3>
                        </div>
                      </div>

                      <span className="text-xs text-[#7A7062] font-medium">
                        {sub.items.length} {sub.items.length === 1 ? 'opción' : 'opciones'}
                      </span>
                    </div>

                    {/* PRODUCTS GRID UNDER THIS SUBCATEGORY */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {sub.items.map((item) => (
                        <ProductCard key={item.id} item={item} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))
        )}
      </main>

      {/* Floating Back to Top Button */}
      {showBackToTop && (
        <button
          onClick={scrollToTop}
          id="btn-scroll-top"
          aria-label="Volver arriba"
          className="fixed bottom-24 right-4 z-30 p-3 rounded-full bg-white hover:bg-[#F6EFE5] border border-[#DFD5C6] text-[#284233] shadow-lg backdrop-blur-md transition-all hover:scale-110 active:scale-95"
        >
          <ArrowUp className="w-4 h-4 text-[#BA7738]" />
        </button>
      )}

      {/* Floating Mozo IA Button on Mobile/Desktop */}
      <div className="fixed bottom-20 right-4 z-40">
        <button
          id="btn-floating-mozo"
          onClick={() => setIsMozoOpen(true)}
          className="p-3.5 sm:px-4 sm:py-3 rounded-full sm:rounded-2xl bg-[#284233] hover:bg-[#1E3327] text-white border border-[#284233] shadow-xl flex items-center gap-2.5 transition-transform hover:scale-105 active:scale-95 group"
        >
          <div className="relative">
            <Bot className="w-5 h-5 text-[#EFE6D8] group-hover:rotate-12 transition-transform" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          </div>
          <span className="hidden sm:inline text-xs font-bold text-white">
            Búnker Bot
          </span>
        </button>
      </div>

      {/* Floating Bottom Cart Bar (appears when items > 0) */}
      {totalCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#EFE6D8]/95 backdrop-blur-md border-t border-[#DFD5C6] p-3 shadow-2xl animate-in slide-in-from-bottom-4 duration-300">
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="relative p-2.5 rounded-xl bg-[#BA7738] text-white font-extrabold text-sm shadow-md">
                <ShoppingBag className="w-5 h-5" />
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#284233] text-white text-[10px] font-extrabold flex items-center justify-center border-2 border-[#EFE6D8]">
                  {totalCount}
                </span>
              </div>
              <div>
                <span className="text-xs text-[#635B4F] block">Total de tu pedido</span>
                <span className="font-serif-brand text-lg sm:text-xl font-extrabold text-[#284233]">
                  {formatPrice(totalPrice)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                id="btn-view-order-bottom"
                onClick={() => setIsCartOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#F6EFE5] border border-[#DFD5C6] text-[#284233] text-xs font-bold transition-all shadow-xs"
              >
                Ver Pedido
              </button>

              <button
                id="btn-checkout-bottom"
                onClick={() => onNavigate('delivery')}
                className="px-5 py-2.5 rounded-xl bg-[#BA7738] hover:bg-[#A8682D] text-white font-extrabold text-xs flex items-center gap-1.5 transition-all shadow-md active:scale-95"
              >
                <span>Finalizar Pedido</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
