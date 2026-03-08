import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, User, Share2, Bookmark, MessageSquare, Shield, Menu, X, Globe, LayoutDashboard, Plus, Settings } from 'lucide-react';
import { format } from 'date-fns';
import { Article } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export default function ArticleDetail() {
  const { id } = useParams();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const categories = ['Top Stories', 'Local', 'World', 'Business', 'Technology', 'Entertainment', 'Sports', 'Science', 'Health'];

  useEffect(() => {
    fetch(`/api/articles/${id}`)
      .then(res => res.json())
      .then(data => {
        setArticle(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Article Not Found</h1>
        <p className="text-gray-500 mb-8">The story you're looking for doesn't exist or has been removed.</p>
        <Link to="/" className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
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
                      <Link 
                        key={cat}
                        to="/"
                        state={{ category: cat }}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors text-left text-gray-600 hover:bg-gray-50"
                      >
                        <Globe size={18} className="text-gray-400" />
                        {cat}
                      </Link>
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
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors"
            >
              <Menu size={20} />
            </button>
            <button 
              onClick={() => navigate('/')}
              className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
          </div>
          
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">
              <Bookmark size={20} />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">
              <Share2 size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12">
        <article>
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <span className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-bold rounded-full uppercase tracking-wider">
                {article.category}
              </span>
              <span className="text-gray-300">|</span>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Clock size={16} />
                {format(new Date(article.created_at), 'MMMM d, yyyy')}
              </div>
            </div>

            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight mb-8 font-serif">
              {article.title}
            </h1>

            <div className="flex items-center justify-between py-6 border-y border-gray-100 mb-10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
                  <User size={24} />
                </div>
                <div>
                  <div className="font-bold text-gray-900">{article.author}</div>
                  <div className="text-sm text-gray-500">Staff Writer</div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <button className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors">
                  <MessageSquare size={18} />
                  <span>Comments</span>
                </button>
              </div>
            </div>
          </div>

          {article.image_url && (
            <div className="mb-12 rounded-3xl overflow-hidden shadow-2xl shadow-gray-200">
              <img 
                src={article.image_url} 
                alt={article.title}
                className="w-full h-auto"
                referrerPolicy="no-referrer"
              />
            </div>
          )}

          <div 
            className="prose prose-lg max-w-none text-gray-800 leading-relaxed font-sans"
            dangerouslySetInnerHTML={{ __html: article.content }}
          />
        </article>

        <div className="mt-20 pt-12 border-t border-gray-100">
          <h3 className="text-2xl font-bold text-gray-900 mb-8">More from G-News</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Placeholder for related articles */}
            <div className="group cursor-pointer">
              <div className="aspect-video bg-gray-100 rounded-2xl mb-4 overflow-hidden">
                <img src="https://picsum.photos/seed/news1/800/450" alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" referrerPolicy="no-referrer" />
              </div>
              <h4 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">The future of artificial intelligence in journalism</h4>
            </div>
            <div className="group cursor-pointer">
              <div className="aspect-video bg-gray-100 rounded-2xl mb-4 overflow-hidden">
                <img src="https://picsum.photos/seed/news2/800/450" alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" referrerPolicy="no-referrer" />
              </div>
              <h4 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">Global climate summit reaches historic agreement</h4>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-gray-50 py-12 mt-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="text-2xl font-serif font-bold text-gray-300 mb-6">G-News</div>
          <div className="flex justify-center gap-8 text-sm text-gray-500 mb-8">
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
