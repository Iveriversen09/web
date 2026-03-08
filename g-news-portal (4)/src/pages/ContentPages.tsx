import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Info, Shield, FileText, HelpCircle } from 'lucide-react';

interface ContentPageProps {
  title: string;
  settingKey: string;
  icon: React.ReactNode;
}

const ContentPage: React.FC<ContentPageProps> = ({ title, settingKey, icon }) => {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/settings')
      .then(res => res.json())
      .then(data => {
        setContent(data[settingKey] || 'Content coming soon...');
        setLoading(false);
      });
  }, [settingKey]);

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <button 
            onClick={() => navigate('/')}
            className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-lg font-bold text-gray-900">{title}</h1>
          <div className="w-10"></div> {/* Spacer */}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-16">
        <div className="flex flex-col items-center mb-12">
          <div className="w-20 h-20 bg-blue-50 rounded-3xl flex items-center justify-center text-blue-600 mb-6">
            {icon}
          </div>
          <h2 className="text-4xl font-bold text-gray-900 font-serif">{title}</h2>
        </div>

        {loading ? (
          <div className="space-y-4">
            <div className="h-4 bg-gray-100 rounded w-full animate-pulse"></div>
            <div className="h-4 bg-gray-100 rounded w-5/6 animate-pulse"></div>
            <div className="h-4 bg-gray-100 rounded w-4/6 animate-pulse"></div>
          </div>
        ) : (
          <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap">
            {content}
          </div>
        )}

        <div className="mt-20 pt-12 border-t border-gray-100 text-center">
          <Link to="/" className="text-blue-600 font-bold hover:underline">Back to Home</Link>
        </div>
      </main>
    </div>
  );
};

export const About = () => <ContentPage title="About Us" settingKey="about_content" icon={<Info size={40} />} />;
export const Privacy = () => <ContentPage title="Privacy Policy" settingKey="privacy_policy" icon={<Shield size={40} />} />;
export const Terms = () => <ContentPage title="Terms of Service" settingKey="terms_of_service" icon={<FileText size={40} />} />;
export const Help = () => <ContentPage title="Help & Support" settingKey="help_content" icon={<HelpCircle size={40} />} />;
