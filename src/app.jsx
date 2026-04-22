import React, { useState, useContext, createContext, useEffect, useRef } from 'react';
import { ShoppingCart, Heart, Play, Plus, Search, X, ChevronLeft, ChevronRight, User, LogOut, Star, Clock, Calendar, Film, Tv, Info } from 'lucide-react';

// ==================== CONTEXT ====================
const AppContext = createContext();

const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [likedItems, setLikedItems] = useState([]);

  const addToCart = (program) => {
    setCart(prev => {
      if (prev.find(item => item.id === program.id)) return prev;
      return [...prev, program];
    });
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const toggleLike = (id) => {
    setLikedItems(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  return (
    <AppContext.Provider value={{ user, setUser, cart, addToCart, removeFromCart, likedItems, toggleLike }}>
      {children}
    </AppContext.Provider>
  );
};

const useApp = () => useContext(AppContext);

// ==================== MODAL COMPONENTS ====================
const LoginModal = ({ isOpen, onClose }) => {
  const { setUser } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!name.trim()) newErrors.name = 'Name is required';
    if (!email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Email is invalid';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      setUser({ name, email, avatar: name.charAt(0).toUpperCase() });
      onClose();
      setName('');
      setEmail('');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#1A1A1A] rounded-2xl w-full max-w-md p-8 border border-gray-800 shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">Sign In</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition"><X size={24} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-300 mb-2">Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-[#0A0A0A] border border-gray-700 rounded-lg p-3 text-white focus:border-red-500 outline-none transition" />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
          </div>
          <div className="mb-6">
            <label className="block text-gray-300 mb-2">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-[#0A0A0A] border border-gray-700 rounded-lg p-3 text-white focus:border-red-500 outline-none transition" />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
          </div>
          <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded-lg transition">Sign In</button>
        </form>
      </div>
    </div>
  );
};

const CartDrawer = ({ isOpen, onClose }) => {
  const { cart, removeFromCart } = useApp();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[#141414] h-full shadow-2xl animate-in slide-in-from-right duration-300">
        <div className="p-6 border-b border-gray-800 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-white">My Cart ({cart.length})</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white"><X size={24} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <p className="text-gray-500 text-center py-10">Your cart is empty</p>
          ) : (
            cart.map(item => (
              <div key={item.id} className="flex gap-3 bg-[#1A1A1A] rounded-xl p-3">
                <img src={item.thumbnail} alt={item.title} className="w-16 h-20 object-cover rounded-lg" />
                <div className="flex-1">
                  <h4 className="font-semibold text-white">{item.title}</h4>
                  <p className="text-sm text-gray-400">{item.category}</p>
                </div>
                <button onClick={() => removeFromCart(item.id)} className="text-red-500 hover:text-red-400"><X size={20} /></button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

const ExpandedModal = ({ program, onClose, onAddToCart, onLike, isLiked }) => {
  const [showEpisodes, setShowEpisodes] = useState(false);
  const relatedContent = [
    { id: 'rel1', title: 'Similar Show 1', thumbnail: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=200', category: 'Action' },
    { id: 'rel2', title: 'Similar Show 2', thumbnail: 'https://images.unsplash.com/photo-1574267432553-4f5d668e9f67?w=200', category: 'Drama' },
    { id: 'rel3', title: 'Similar Show 3', thumbnail: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=200', category: 'Thriller' },
  ];

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'unset'; };
  }, []);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md animate-in fade-in duration-200" onClick={onClose}>
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#0F0F0F] rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 z-10 bg-black/50 rounded-full p-2 hover:bg-red-600 transition"><X className="text-white" size={24} /></button>
        
        {/* Banner */}
        <div className="relative h-64 md:h-80 bg-cover bg-center" style={{ backgroundImage: `url(${program.bannerImage || program.thumbnail})` }}>
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F0F] via-transparent to-transparent"></div>
        </div>
        
        {/* Details */}
        <div className="p-6 md:p-8">
          <div className="flex items-start justify-between flex-wrap gap-4 mb-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">{program.title}</h2>
              <div className="flex gap-3 text-sm text-gray-400">
                <span className="flex items-center gap-1"><Film size={14} /> {program.category || 'Movie'}</span>
                <span className="flex items-center gap-1"><Clock size={14} /> {program.duration || '2h 15m'}</span>
                {program.seasons && <span className="flex items-center gap-1"><Tv size={14} /> {program.seasons} Seasons</span>}
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => onLike(program.id)} className={`p-2 rounded-full transition ${isLiked ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-red-600/80'}`}><Heart size={20} fill={isLiked ? 'white' : 'none'} /></button>
              <button onClick={() => onAddToCart(program)} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold flex items-center gap-2 transition"><Play size={18} /> Play Now</button>
              <button onClick={() => onAddToCart(program)} className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg font-semibold flex items-center gap-2 transition"><Plus size={18} /> Add to Cart</button>
            </div>
          </div>
          
          <p className="text-gray-300 leading-relaxed mb-6">{program.description || 'An immersive cinematic experience that will keep you on the edge of your seat. Masterfully crafted storytelling with stunning visuals.'}</p>
          
          {/* Episode List (if series) */}
          {program.seasons && program.episodes && (
            <div className="mb-6">
              <button onClick={() => setShowEpisodes(!showEpisodes)} className="flex items-center gap-2 text-white font-semibold bg-gray-800 px-4 py-2 rounded-lg">📺 {showEpisodes ? 'Hide' : 'Show'} Episodes</button>
              {showEpisodes && (
                <div className="mt-3 space-y-2 max-h-60 overflow-y-auto">
                  {program.episodes.map((ep, idx) => (
                    <div key={idx} className="bg-[#1A1A1A] p-3 rounded-lg flex justify-between items-center">
                      <span className="text-white">Episode {idx+1}: {ep.title}</span>
                      <span className="text-gray-400 text-sm">{ep.duration}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {/* More Like This */}
          <div className="mt-8">
            <h3 className="text-xl font-bold text-white mb-4">More Like This</h3>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
              {relatedContent.map(item => (
                <div key={item.id} className="flex-shrink-0 w-36 cursor-pointer hover:scale-105 transition">
                  <img src={item.thumbnail} alt={item.title} className="w-full h-24 object-cover rounded-lg" />
                  <p className="text-sm text-white mt-1">{item.title}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== PROGRAM CARD ====================
const ProgrammeCard = ({ program, onAddToCart, onLike, isLiked, onExpand }) => {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <div 
      className="relative flex-shrink-0 w-52 md:w-64 rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:z-20"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onExpand(program)}
    >
      <div className="relative">
        <img src={program.thumbnail} alt={program.title} className="w-full h-36 md:h-44 object-cover rounded-xl transition-transform duration-300 group-hover:scale-105" />
        {program.badge && (
          <span className="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full">{program.badge}</span>
        )}
        
        {/* Hover Overlay with actions */}
        {isHovered && (
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col justify-end p-3 rounded-xl animate-in fade-in duration-200">
            <h4 className="text-white font-bold text-sm mb-1">{program.title}</h4>
            <p className="text-gray-300 text-xs mb-2 line-clamp-2">{program.description?.slice(0, 60)}...</p>
            <div className="flex gap-2">
              <button onClick={(e) => { e.stopPropagation(); onExpand(program); }} className="flex-1 bg-white text-black text-xs font-semibold py-1 rounded flex items-center justify-center gap-1"><Play size={12} /> Play</button>
              <button onClick={(e) => { e.stopPropagation(); onLike(program.id); }} className={`p-1 rounded ${isLiked ? 'bg-red-600' : 'bg-gray-700'} hover:bg-red-600 transition`}><Heart size={14} fill={isLiked ? 'white' : 'none'} color="white" /></button>
              <button onClick={(e) => { e.stopPropagation(); onAddToCart(program); }} className="p-1 bg-gray-700 hover:bg-gray-600 rounded transition"><Plus size={14} color="white" /></button>
            </div>
          </div>
        )}
      </div>
      <div className="mt-2 px-1">
        <h4 className="text-white text-sm font-medium truncate">{program.title}</h4>
      </div>
    </div>
  );
};

// ==================== CONTENT ROW WITH SCROLL BUTTONS ====================
const ContentRow = ({ title, programs, onAddToCart, onLike, likedItems, onExpand }) => {
  const scrollRef = useRef(null);
  
  const scroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -400 : 400;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };
  
  return (
    <div className="mb-10 group">
      <div className="flex justify-between items-center mb-4 px-4 md:px-8">
        <h2 className="text-xl md:text-2xl font-bold text-white">{title}</h2>
        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition">
          <button onClick={() => scroll('left')} className="bg-black/50 hover:bg-black/80 p-2 rounded-full transition"><ChevronLeft size={20} className="text-white" /></button>
          <button onClick={() => scroll('right')} className="bg-black/50 hover:bg-black/80 p-2 rounded-full transition"><ChevronRight size={20} className="text-white" /></button>
        </div>
      </div>
      <div ref={scrollRef} className="flex gap-4 overflow-x-auto scrollbar-hide px-4 md:px-8 scroll-smooth">
        {programs.map(program => (
          <ProgrammeCard 
            key={program.id}
            program={program}
            onAddToCart={onAddToCart}
            onLike={onLike}
            isLiked={likedItems.includes(program.id)}
            onExpand={onExpand}
          />
        ))}
      </div>
    </div>
  );
};

// ==================== HERO SLIDER ====================
const HeroSlider = ({ onAddToCart }) => {
  const slides = [
    { id: 1, title: 'Edge of Tomorrow', description: 'An epic sci-fi thriller where humanity fights for survival.', image: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=1920', cta: 'Play Now' },
    { id: 2, title: 'Global Sports Live', description: 'Championship finals, exclusive interviews, and non-stop action.', image: 'https://images.unsplash.com/photo-1574267432553-4f5d668e9f67?q=80&w=1920', cta: 'Watch Live' },
    { id: 3, title: 'Original Series: Empire', description: 'Award-winning drama about power, family and betrayal.', image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1920', cta: 'Binge Now' },
    { id: 4, title: 'Breaking News: World Summit', description: 'Live coverage of global headlines and real-time updates.', image: 'https://images.unsplash.com/photo-1585951237318-9ea5e175b891?q=80&w=1920', cta: 'Watch News' },
  ];
  
  const [current, setCurrent] = useState(0);
  const intervalRef = useRef(null);
  
  const nextSlide = () => setCurrent((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  
  useEffect(() => {
    intervalRef.current = setInterval(nextSlide, 5000);
    return () => clearInterval(intervalRef.current);
  }, []);
  
  const handleDotClick = (index) => {
    setCurrent(index);
    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(nextSlide, 5000);
  };
  
  return (
    <div className="relative w-full h-[70vh] min-h-[500px] overflow-hidden">
      {slides.map((slide, index) => (
        <div key={slide.id} className={`absolute inset-0 transition-opacity duration-1000 ${index === current ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}>
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${slide.image})` }}></div>
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent"></div>
          <div className="relative z-20 flex flex-col justify-center h-full px-6 md:px-16 max-w-2xl">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 animate-fade-in-up">{slide.title}</h1>
            <p className="text-gray-200 text-base md:text-lg mb-6 animate-fade-in-up animation-delay-100">{slide.description}</p>
            <div className="flex gap-4 animate-fade-in-up animation-delay-200">
              <button onClick={() => onAddToCart({ id: slide.id, title: slide.title, thumbnail: slide.image, category: 'Featured' })} className="bg-white hover:bg-gray-200 text-black font-bold py-2 px-6 rounded-md flex items-center gap-2 transition"><Play size={18} /> {slide.cta}</button>
              <button onClick={() => onAddToCart({ id: slide.id, title: slide.title, thumbnail: slide.image, category: 'Featured' })} className="bg-gray-700/70 hover:bg-gray-600/80 text-white font-bold py-2 px-6 rounded-md flex items-center gap-2 transition backdrop-blur-sm"><Plus size={18} /> My List</button>
            </div>
          </div>
        </div>
      ))}
      
      {/* Navigation Arrows */}
      <button onClick={prevSlide} className="absolute left-4 top-1/2 -translate-y-1/2 z-30 bg-black/50 hover:bg-black/80 p-2 rounded-full transition"><ChevronLeft size={32} className="text-white" /></button>
      <button onClick={nextSlide} className="absolute right-4 top-1/2 -translate-y-1/2 z-30 bg-black/50 hover:bg-black/80 p-2 rounded-full transition"><ChevronRight size={32} className="text-white" /></button>
      
      {/* Dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex gap-3">
        {slides.map((_, i) => (
          <button key={i} onClick={() => handleDotClick(i)} className={`w-2 h-2 rounded-full transition-all ${i === current ? 'bg-red-600 w-6' : 'bg-gray-400 hover:bg-gray-300'}`}></button>
        ))}
      </div>
    </div>
  );
};

// ==================== FOOTER ====================
const Footer = () => {
  return (
    <footer className="bg-[#0A0A0A] border-t border-gray-800 mt-16 py-12 px-6 md:px-16">
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
        <div><h4 className="text-white font-bold mb-4">Company</h4><ul className="space-y-2 text-gray-400 text-sm"><li>About</li><li>Careers</li><li>Press</li></ul></div>
        <div><h4 className="text-white font-bold mb-4">Support</h4><ul className="space-y-2 text-gray-400 text-sm"><li>Help Center</li><li>Contact</li><li>FAQs</li></ul></div>
        <div><h4 className="text-white font-bold mb-4">Legal</h4><ul className="space-y-2 text-gray-400 text-sm"><li>Terms</li><li>Privacy Policy</li><li>Cookies</li></ul></div>
        <div><h4 className="text-white font-bold mb-4">Social</h4><ul className="space-y-2 text-gray-400 text-sm"><li>Instagram</li><li>Twitter</li><li>YouTube</li></ul></div>
      </div>
      <div className="text-center text-gray-500 text-xs mt-10">© 2025 PrimeStream. All rights reserved.</div>
    </footer>
  );
};

// ==================== NAVBAR ====================
const Navbar = ({ onLoginClick, onCartClick, cartCount, user, onLogout }) => {
  const [active, setActive] = useState('Home');
  const menuItems = ['Home', 'Movies', 'TV Shows', 'Sports', 'News'];
  
  return (
    <nav className="sticky top-0 z-40 bg-black/80 backdrop-blur-md border-b border-gray-800">
      <div className="flex items-center justify-between px-4 md:px-8 py-4">
        <div className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-red-600 to-white bg-clip-text text-transparent">PrimeStream</div>
        
        <div className="hidden md:flex gap-6">
          {menuItems.map(item => (
            <button key={item} onClick={() => setActive(item)} className={`text-sm font-medium transition ${active === item ? 'text-white border-b-2 border-red-600' : 'text-gray-400 hover:text-white'}`}>{item}</button>
          ))}
        </div>
        
        <div className="flex items-center gap-4">
          <button className="text-gray-300 hover:text-white"><Search size={20} /></button>
          <button onClick={onCartClick} className="relative text-gray-300 hover:text-white">
            <ShoppingCart size={20} />
            {cartCount > 0 && <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full px-1.5 py-0.5 min-w-[18px] text-center">{cartCount}</span>}
          </button>
          
          {user ? (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-white font-bold text-sm">{user.avatar}</div>
              <button onClick={onLogout} className="text-gray-400 hover:text-white"><LogOut size={18} /></button>
            </div>
          ) : (
            <button onClick={onLoginClick} className="bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded-md text-sm font-semibold transition">Login</button>
          )}
        </div>
      </div>
    </nav>
  );
};

// ==================== MAIN APP ====================
const App = () => {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [expandedProgram, setExpandedProgram] = useState(null);
  const { user, setUser, cart, addToCart, removeFromCart, likedItems, toggleLike } = useApp();
  
  const programsData = {
    originals: [
      { id: 'o1', title: 'The Midnight Order', thumbnail: 'https://images.unsplash.com/photo-1535016120720-40c646be5580?w=400', description: 'Secret societies and supernatural mysteries unfold.', badge: 'NEW', category: 'Series', duration: '45m', seasons: 2, episodes: [{ title: 'Pilot', duration: '48m' }, { title: 'The Awakening', duration: '52m' }] },
      { id: 'o2', title: 'Echoes of War', thumbnail: 'https://images.unsplash.com/photo-1509281373149-e957c6296406?w=400', description: 'Epic historical drama of courage and sacrifice.', category: 'Movie', duration: '2h 45m' },
      { id: 'o3', title: 'Cyber Frontier', thumbnail: 'https://images.unsplash.com/photo-1545671913-b89ac1b4ac10?w=400', description: 'AI rebellion meets humanity in this cyberpunk thriller.', badge: 'NEW', category: 'Series', duration: '52m', seasons: 1, episodes: [{ title: 'System Crash', duration: '55m' }] },
    ],
    liveNow: [
      { id: 'l1', title: 'UEFA Champions League', thumbnail: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=400', description: 'Live final match: Real Madrid vs Bayern', badge: 'LIVE', category: 'Sports', duration: 'Live' },
      { id: 'l2', title: 'NBA Finals Game 7', thumbnail: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=400', description: '4th quarter thriller', badge: 'LIVE', category: 'Sports', duration: 'Live' },
    ],
    trending: [
      { id: 't1', title: 'Global News Network', thumbnail: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=400', description: 'Breaking news coverage worldwide', category: 'News', duration: '30m' },
      { id: 't2', title: 'Market Watch', thumbnail: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=400', description: 'Live stock market analysis', category: 'Business', duration: '45m' },
    ],
    business: [
      { id: 'b1', title: 'Bloomberg Markets', thumbnail: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=400', description: 'Global financial insights', category: 'Business', duration: '60m' },
      { id: 'b2', title: 'Tech Economy', thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400', description: 'Technology and market trends', category: 'Business', duration: '45m' },
    ],
    weather: [
      { id: 'w1', title: 'Global Weather Forecast', thumbnail: 'https://images.unsplash.com/photo-1504608524841-42fe6f032f9b?w=400', description: 'Hurricane season updates', category: 'Weather', duration: '15m' },
      { id: 'w2', title: 'Storm Tracker', thumbnail: 'https://images.unsplash.com/photo-1527482937786-6608f6e14c15?w=400', description: 'Live severe weather alerts', badge: 'LIVE', category: 'Weather', duration: 'Live' },
    ],
  };
  
  const allPrograms = [...programsData.originals, ...programsData.liveNow, ...programsData.trending, ...programsData.business, ...programsData.weather];
  
  const handleAddToCart = (program) => {
    addToCart(program);
  };
  
  const handleLogout = () => {
    setUser(null);
  };
  
  return (
    <div className="min-h-screen bg-black">
      <Navbar onLoginClick={() => setIsLoginOpen(true)} onCartClick={() => setIsCartOpen(true)} cartCount={cart.length} user={user} onLogout={handleLogout} />
      
      <HeroSlider onAddToCart={handleAddToCart} />
      
      <div className="mt-8 space-y-8">
        <ContentRow title="Featured Originals" programs={programsData.originals} onAddToCart={handleAddToCart} onLike={toggleLike} likedItems={likedItems} onExpand={setExpandedProgram} />
        <ContentRow title="Live Now 🔴" programs={programsData.liveNow} onAddToCart={handleAddToCart} onLike={toggleLike} likedItems={likedItems} onExpand={setExpandedProgram} />
        <ContentRow title="Trending Shows" programs={programsData.trending} onAddToCart={handleAddToCart} onLike={toggleLike} likedItems={likedItems} onExpand={setExpandedProgram} />
        <ContentRow title="Business News" programs={programsData.business} onAddToCart={handleAddToCart} onLike={toggleLike} likedItems={likedItems} onExpand={setExpandedProgram} />
        <ContentRow title="Weather Updates" programs={programsData.weather} onAddToCart={handleAddToCart} onLike={toggleLike} likedItems={likedItems} onExpand={setExpandedProgram} />
      </div>
      
      <Footer />
      
      <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      
      {expandedProgram && (
        <ExpandedModal 
          program={expandedProgram} 
          onClose={() => setExpandedProgram(null)} 
          onAddToCart={handleAddToCart}
          onLike={toggleLike}
          isLiked={likedItems.includes(expandedProgram.id)}
        />
      )}
      
      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up { animation: fade-in-up 0.6s ease-out forwards; }
        .animation-delay-100 { animation-delay: 0.1s; opacity: 0; }
        .animation-delay-200 { animation-delay: 0.2s; opacity: 0; }
        .animate-in { animation-duration: 0.2s; animation-fill-mode: both; }
        .fade-in { animation-name: fade-in; }
        .zoom-in-95 { animation-name: zoom-in-95; }
        .slide-in-from-right { animation-name: slide-in-from-right; }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes zoom-in-95 { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        @keyframes slide-in-from-right { from { transform: translateX(100%); } to { transform: translateX(0); } }
      `}</style>
    </div>
  );
};

// ==================== ROOT ====================
const Root = () => {
  return (
    <AppProvider>
      <App />
    </AppProvider>
  );
};

export default Root;