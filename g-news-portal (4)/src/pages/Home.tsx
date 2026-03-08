import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Menu, User, TrendingUp, Globe, Shield, X, Settings, LayoutDashboard, FileText, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { Article } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function Home() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('Top Stories');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (location.state?.category) {
      setSelectedCategory(location.state.category);
    }
  }, [location.state]);

  useEffect(() => {
    fetch('/api/articles')
      .then(res => res.json())
      .then(data => {
        setArticles(data);
        setLoading(false);
      });
  }, []);

  const categories = ['Top Stories', 'Local', 'World', 'Business', 'Technology', 'Entertainment', 'Sports', 'Science', 'Health'];

  const filteredArticles = selectedCategory === 'Top Stories' 
    ? articles 
    : articles.filter(a => a.category.toLowerCase() === selectedCategory.toLowerCase());

  const trendingArticles = articles.slice(0, 4);

  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      {/* Sidebar / Drawer */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/50 z-[60] backdrop-blur-sm"
            />
            
            {/* Drawer Content */}
            <motion.aside 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 bottom-0 w-80 bg-white z-[70] shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <Link to="/" className="text-2xl font-serif font-bold text-blue-600">G-News</Link>
                <button 
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-full text-gray-500"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                <div>
                  <h3 className="px-4 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Categories</h3>
                  <div className="space-y-1">
                    {categories.map(cat => (
                      <button 
                        key={cat}
                        onClick={() => {
                          setSelectedCategory(cat);
                          setIsSidebarOpen(false);
                        }}
                        className={cn(
                          "w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors text-left",
                          selectedCategory === cat 
                            ? "bg-blue-50 text-blue-600" 
                            : "text-gray-600 hover:bg-gray-50"
                        )}
                      >
                        <Globe size={18} className={selectedCategory === cat ? "text-blue-600" : "text-gray-400"} />
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 border-t border-gray-100">
                <div className="bg-gray-50 rounded-2xl p-4">
                  <p className="text-xs text-gray-500 text-center">© 2026 G-News Portal. All rights reserved.</p>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 hover:bg-gray-100 rounded-full"
            >
              <Menu size={20} />
            </button>
            <Link to="/" className="text-2xl font-serif font-bold text-gray-900 tracking-tight">
              G-News
            </Link>
          </div>

          <div className="flex-1 max-w-2xl mx-8 hidden md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Search for topics, locations & sources"
                className="w-full bg-gray-100 border-none rounded-lg py-2.5 pl-10 pr-4 focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <button className="p-2 hover:bg-gray-100 rounded-full">
              <Search size={20} className="text-gray-500" />
            </button>
          </div>
          <div className="w-10 hidden md:block"></div>
        </div>

        {/* Categories */}
        <div className="max-w-7xl mx-auto px-4 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-6 h-12 whitespace-nowrap">
            {categories.map(cat => (
              <button 
                key={cat} 
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "text-sm font-medium transition-all border-b-2 h-full px-1",
                  selectedCategory === cat 
                    ? "text-blue-600 border-blue-600" 
                    : "text-gray-600 border-transparent hover:text-blue-600 hover:border-blue-600"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Feed */}
          <div className="lg:col-span-8 space-y-8">
            <div className="flex items-center justify-between border-b border-gray-200 pb-4">
              <h2 className="text-xl font-semibold flex items-center gap-2 text-blue-600 capitalize">
                <Globe size={20} /> {selectedCategory.toLowerCase()}
              </h2>
              <span className="text-sm text-gray-500">{format(new Date(), 'EEEE, MMMM do')}</span>
            </div>

            {loading ? (
              <div className="space-y-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="animate-pulse flex gap-6">
                    <div className="flex-1 space-y-4">
                      <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-200 rounded w-full"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </div>
                    <div className="w-32 h-32 bg-gray-200 rounded-xl"></div>
                  </div>
                ))}
              </div>
            ) : filteredArticles.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
                <p className="text-gray-500">No articles found in {selectedCategory}. Try another category!</p>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredArticles.map(article => (
                  <Link 
                    key={article.id} 
                    to={`/article/${article.id}`}
                    className="group bg-white p-6 rounded-2xl border border-gray-100 hover:shadow-lg transition-all flex flex-col md:flex-row gap-6"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">{article.category}</span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-400">{format(new Date(article.created_at), 'MMM d, yyyy')}</span>
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors leading-tight">
                        {article.title}
                      </h3>
                      <p className="text-gray-600 line-clamp-3 text-sm leading-relaxed">
                        {article.summary}
                      </p>
                    </div>
                    {article.image_url && (
                      <div className="w-full md:w-48 h-48 md:h-32 shrink-0 overflow-hidden rounded-xl">
                        <img 
                          src={article.image_url} 
                          alt={article.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4 space-y-8">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <TrendingUp size={20} className="text-red-500" /> Trending
              </h2>
              <div className="space-y-4">
                {trendingArticles.length > 0 ? (
                  trendingArticles.map((item, i) => (
                    <Link key={item.id} to={`/article/${item.id}`} className="flex gap-4 items-start group cursor-pointer">
                      <span className="text-2xl font-bold text-gray-200 group-hover:text-blue-500 transition-colors">{i + 1}</span>
                      <p className="text-sm font-medium text-gray-800 leading-snug group-hover:text-blue-600 transition-colors">{item.title}</p>
                    </Link>
                  ))
                ) : (
                  [
                    "Global markets react to new economic data",
                    "Breakthrough in sustainable energy research",
                    "Major tech conference kicks off in San Francisco",
                    "New discoveries in deep sea exploration"
                  ].map((item, i) => (
                    <div key={i} className="flex gap-4 items-start group cursor-pointer opacity-50">
                      <span className="text-2xl font-bold text-gray-200">{i + 1}</span>
                      <p className="text-sm font-medium text-gray-800 leading-snug">{item}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-blue-600 p-6 rounded-2xl text-white shadow-lg">
              <h3 className="text-lg font-bold mb-2">Stay Updated</h3>
              <p className="text-blue-100 text-sm mb-4">Get the latest news delivered directly to your inbox every morning.</p>
              <div className="flex gap-2">
                <input 
                  type="email" 
                  placeholder="Email address"
                  className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm w-full outline-none focus:bg-white/20"
                />
                <button className="bg-white text-blue-600 px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-50 transition-colors">
                  Join
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 mt-20 py-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-2xl font-serif font-bold text-gray-400">G-News</div>
          <div className="flex gap-8 text-sm text-gray-500">
            <Link to="/about" className="hover:text-blue-600">About</Link>
            <Link to="/privacy" className="hover:text-blue-600">Privacy</Link>
            <Link to="/terms" className="hover:text-blue-600">Terms</Link>
            <Link to="/help" className="hover:text-blue-600">Help</Link>
            <Link to="/admin/login" className="hover:text-blue-600">Admin</Link>
          </div>
          <p className="text-sm text-gray-400">© 2026 G-News Portal. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
