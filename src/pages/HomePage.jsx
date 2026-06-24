import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import * as Icons from 'lucide-react';
import { toolsData, categories } from '../data/tools';
import ToolModal from '../components/ToolModal';

function HomePage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedTool, setSelectedTool] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const searchInputRef = useRef(null);
  const [activeFaq, setActiveFaq] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [formSubmitted, setFormSubmitted] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '/' && document.activeElement !== searchInputRef.current) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filteredTools = toolsData.filter((tool) => {
    const matchesSearch = tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'all' || tool.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryCount = (categoryId) => {
    if (categoryId === 'all') return toolsData.length;
    return toolsData.filter(t => t.category === categoryId).length;
  };

  const handleOpenTool = (tool) => {
    if (tool.route) {
      navigate(tool.route);
      return;
    }
    setSelectedTool(tool);
    setIsModalOpen(true);
  };

  const handleCloseTool = () => {
    setIsModalOpen(false);
    setSelectedTool(null);
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (formData.name && formData.email && formData.message) {
      setFormSubmitted(true);
      setTimeout(() => {
        setFormSubmitted(false);
        setFormData({ name: '', email: '', subject: '', message: '' });
      }, 5000);
    }
  };

  const renderIcon = (iconName, className = 'w-6 h-6') => {
    const IconComponent = Icons[iconName];
    if (!IconComponent) return <Icons.HelpCircle className={className} />;
    return <IconComponent className={className} />;
  };

  return (
    <div className="min-h-screen bg-brand-beige flex flex-col font-sans transition-all selection:bg-brand-orange/20 selection:text-brand-orange">
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-stone-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => { setActiveCategory('all'); setSearchQuery(''); }}>
            <div className="w-9 h-9 bg-brand-orange rounded-xl flex items-center justify-center text-white shadow-md shadow-brand-orange/20">
              <Icons.Cpu className="w-5 h-5 stroke-[1.5]" />
            </div>
            <div>
              <span className="font-serif text-lg font-black tracking-tight text-stone-900">
                TinyTools<span className="text-brand-orange">.net</span>
              </span>
              <span className="hidden sm:block text-[9px] text-stone-400 font-bold uppercase tracking-wider -mt-0.5">
                Free & Secure Web Toolbox
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-stone-600">
            <a href="#tools" className="hover:text-brand-orange transition-colors">Utility Tools</a>
            <a href="#blog" className="hover:text-brand-orange transition-colors">Articles</a>
            <a href="#faq" className="hover:text-brand-orange transition-colors">FAQs</a>
            <a href="#contact" className="hover:text-brand-orange transition-colors">Contact Us</a>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="#tools"
              className="px-4 py-2 bg-brand-cream border border-brand-orange/20 text-brand-orange hover:bg-brand-orange hover:text-white rounded-xl text-xs sm:text-sm font-bold shadow-sm shadow-brand-orange/5 active:scale-[0.98] transition-all"
            >
              Explore Tools
            </a>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden bg-gradient-to-b from-brand-cream/80 via-brand-cream/20 to-transparent pt-12 sm:pt-20 pb-16">
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-brand-orange/10 rounded-full text-xs font-bold text-brand-orange shadow-sm mb-6 animate-pulse-soft">
            <Icons.Sparkles className="w-3.5 h-3.5" />
            <span>100% Free, Secure & Browser-Based</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-brand-brown tracking-tight font-serif mb-6 leading-[1.15]">
            Every Tool You <br className="sm:hidden" />
            <span className="italic text-brand-orange relative">
              Actually
              <span className="absolute left-0 bottom-1 w-full h-[6px] bg-brand-orange/15 rounded-full -z-10"></span>
            </span> Need
          </h1>

          <p className="text-stone-500 text-sm sm:text-lg max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
            A comprehensive suite of free, lightweight online utility tools designed to solve your everyday files, calculations, and conversion tasks instantly. No registration or setups required.
          </p>

          <div className="max-w-xl mx-auto relative group">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-stone-400 group-focus-within:text-brand-orange transition-colors">
              <Icons.Search className="w-5 h-5" />
            </div>
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search across all 23 utility tools... (Press '/' to focus)"
              className="w-full pl-12 pr-12 py-3.5 sm:py-4 bg-white border border-stone-200/80 rounded-2xl shadow-xl shadow-stone-100/50 focus:outline-none focus:ring-4 focus:ring-brand-orange/10 focus:border-brand-orange text-stone-700 text-sm sm:text-base transition-all placeholder:text-stone-400"
            />
            {searchQuery ? (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-4 flex items-center text-stone-400 hover:text-stone-600 transition-colors"
              >
                <Icons.XCircle className="w-5 h-5" />
              </button>
            ) : (
              <div className="absolute inset-y-0 right-4 hidden sm:flex items-center text-[10px] text-stone-400 font-bold px-1.5 bg-stone-100 rounded-md border border-stone-200/50 h-6 my-auto">
                /
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="tools" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
        <div className="flex overflow-x-auto pb-3 -mx-4 px-4 scrollbar-none gap-2 justify-start lg:justify-center">
          {categories.map((cat) => {
            const count = getCategoryCount(cat.id);
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all border ${
                  activeCategory === cat.id
                    ? 'bg-brand-brown border-brand-brown text-white shadow-md'
                    : 'bg-white border-stone-200/60 text-stone-600 hover:bg-stone-50 hover:text-stone-900 shadow-sm'
                }`}
              >
                {cat.name}
                <span className={`px-2 py-0.5 rounded-md text-[10px] ${
                  activeCategory === cat.id ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-500'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex-1 mb-20">
        {filteredTools.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredTools.map((tool) => (
              <div
                key={tool.id}
                onClick={() => handleOpenTool(tool)}
                className={`group flex flex-col p-5 bg-white border ${tool.colorTheme.border} rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-1 hover:bg-white cursor-pointer transition-all duration-300`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-2.5 rounded-2xl ${tool.colorTheme.iconBg} flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-300`}>
                    {renderIcon(tool.iconName, "w-6 h-6 stroke-[1.5]")}
                  </div>
                  <span className="text-[10px] text-stone-400 group-hover:text-stone-500 transition-colors uppercase font-bold tracking-wider pt-1">
                    {tool.category}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-stone-900 tracking-tight mb-2 text-left group-hover:text-brand-orange transition-colors">
                  {tool.name}
                </h3>

                <p className="text-stone-500 text-xs sm:text-sm text-left flex-1 mb-4 leading-relaxed font-medium">
                  {tool.description}
                </p>

                <div className="flex items-center gap-1.5 text-xs font-bold text-stone-400 group-hover:text-brand-orange transition-colors pt-2 border-t border-stone-50">
                  <span>Open Tool</span>
                  <Icons.ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-16 text-center bg-white rounded-3xl border border-stone-100 max-w-lg mx-auto shadow-sm">
            <Icons.HelpCircle className="w-12 h-12 text-stone-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-stone-700">No tools found</h3>
            <p className="text-stone-400 text-sm mt-1 px-6">
              We couldn't find any tool matching "{searchQuery}". Try filtering by category or check your spelling.
            </p>
            <button
              onClick={() => { setSearchQuery(''); setActiveCategory('all'); }}
              className="mt-6 px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-600 rounded-xl text-xs font-bold transition-all"
            >
              Clear Search & Filter
            </button>
          </div>
        )}
      </main>

      <section id="blog" className="bg-stone-50 border-t border-b border-stone-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-10">
            <div className="text-left">
              <span className="text-xs text-brand-orange font-bold uppercase tracking-wider">Expert Insights</span>
              <h2 className="text-2xl sm:text-3xl font-bold text-brand-brown font-serif mt-1">Recent Blog Posts</h2>
            </div>
            <a href="#blog" className="text-xs sm:text-sm font-bold text-stone-500 hover:text-brand-orange flex items-center gap-1 transition-colors">
              <span>View All Articles</span>
              <Icons.ChevronRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="bg-white border border-stone-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all group flex flex-col h-full text-left">
              <div className="p-6 flex-1 flex flex-col">
                <span className="px-2.5 py-1 bg-red-50 text-red-600 font-bold rounded-lg text-[10px] uppercase tracking-wider self-start mb-4">
                  PDF Guides
                </span>
                <h3 className="text-base sm:text-lg font-bold text-stone-900 group-hover:text-brand-orange transition-colors leading-snug mb-3">
                  How to Compress PDF Files Without Losing Image Quality
                </h3>
                <p className="text-stone-500 text-xs sm:text-sm leading-relaxed mb-4 flex-1">
                  Discover the mathematical trade-offs behind compressing PDF text layers vs vector shapes, and learn how our client-side compressor maximizes efficiency.
                </p>
                <div className="flex items-center justify-between text-xs text-stone-400 font-semibold pt-4 border-t border-stone-50">
                  <span>3 min read</span>
                  <span>June 20, 2026</span>
                </div>
              </div>
            </article>

            <article className="bg-white border border-stone-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all group flex flex-col h-full text-left">
              <div className="p-6 flex-1 flex flex-col">
                <span className="px-2.5 py-1 bg-blue-50 text-blue-600 font-bold rounded-lg text-[10px] uppercase tracking-wider self-start mb-4">
                  Graphic Utilities
                </span>
                <h3 className="text-base sm:text-lg font-bold text-stone-900 group-hover:text-brand-orange transition-colors leading-snug mb-3">
                  Best Free Image Compressors and Resizers for Content Creators
                </h3>
                <p className="text-stone-500 text-xs sm:text-sm leading-relaxed mb-4 flex-1">
                  Optimize your graphics catalog. A side-by-side study on layout adjustments, sizing guidelines, and asset compression for modern mobile responsive sites.
                </p>
                <div className="flex items-center justify-between text-xs text-stone-400 font-semibold pt-4 border-t border-stone-50">
                  <span>5 min read</span>
                  <span>June 18, 2026</span>
                </div>
              </div>
            </article>

            <article className="bg-white border border-stone-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all group flex flex-col h-full text-left">
              <div className="p-6 flex-1 flex flex-col">
                <span className="px-2.5 py-1 bg-emerald-50 text-emerald-600 font-bold rounded-lg text-[10px] uppercase tracking-wider self-start mb-4">
                  Security
                </span>
                <h3 className="text-base sm:text-lg font-bold text-stone-900 group-hover:text-brand-orange transition-colors leading-snug mb-3">
                  Why Client-Side Processing is the Future of Web Security
                </h3>
                <p className="text-stone-500 text-xs sm:text-sm leading-relaxed mb-4 flex-1">
                  We look under the hood of browser compilation. Learn how WebAssembly allows files, PDFs, and images to remain safely in your browser sandbox without server uploads.
                </p>
                <div className="flex items-center justify-between text-xs text-stone-400 font-semibold pt-4 border-t border-stone-50">
                  <span>4 min read</span>
                  <span>June 15, 2026</span>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <footer id="footer" className="bg-white border-t border-stone-100 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16 border-b border-stone-100">
            <div id="faq" className="lg:col-span-7 text-left">
              <span className="text-xs text-brand-orange font-bold uppercase tracking-wider">Common Inquiries</span>
              <h2 className="text-2xl sm:text-3xl font-bold text-brand-brown font-serif mt-1 mb-8">Frequently Asked Questions</h2>

              <div className="space-y-4">
                {[
                  {
                    q: "Are my files safe? Do you store my PDFs or photos?",
                    a: "Absolutely! All tools on TinyTools.net operate strictly client-side. We utilize browser APIs and Javascript modules to compress, merge, convert, or resize files directly inside your browser. No files are ever uploaded to a server, guaranteeing 100% privacy."
                  },
                  {
                    q: "Do I need to sign up or pay to use these utilities?",
                    a: "No subscription or credentials required. TinyTools is 100% free with no monthly caps, no watermark stamps, and no account requirements. Simply visit the site and click any tool to get started."
                  },
                  {
                    q: "How can I suggest new tools or report bugs?",
                    a: "We welcome all reviews and utility requests! You can send us your comments directly using the contact form on this page, or contribute ideas to our repository."
                  },
                  {
                    q: "Can I use these tools on my mobile phone?",
                    a: "Yes! TinyTools is completely responsive and built with a mobile-first Tailwind design system. It functions seamlessly across all major smartphone browsers (iOS and Android)."
                  }
                ].map((item, index) => (
                  <div key={index} className="border border-stone-100 bg-stone-50/50 rounded-2xl overflow-hidden">
                    <button
                      onClick={() => setActiveFaq(activeFaq === index ? null : index)}
                      className="w-full flex justify-between items-center p-4 text-sm sm:text-base font-bold text-stone-800 hover:text-stone-900 transition-colors"
                    >
                      <span className="text-left pr-4">{item.q}</span>
                      {activeFaq === index ? (
                        <Icons.ChevronUp className="w-5 h-5 text-brand-orange shrink-0" />
                      ) : (
                        <Icons.ChevronDown className="w-5 h-5 text-stone-400 shrink-0" />
                      )}
                    </button>
                    {activeFaq === index && (
                      <div className="px-4 pb-4 text-xs sm:text-sm text-stone-500 leading-relaxed border-t border-stone-100/50 pt-3">
                        {item.a}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div id="contact" className="lg:col-span-5 text-left bg-stone-50/50 border border-stone-100 p-6 rounded-3xl">
              <span className="text-xs text-brand-orange font-bold uppercase tracking-wider">Get In Touch</span>
              <h2 className="text-2xl font-bold text-brand-brown font-serif mt-1 mb-6">Contact Us</h2>

              {formSubmitted ? (
                <div className="p-5 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl text-sm font-semibold space-y-2 flex flex-col items-center text-center animate-in fade-in duration-300">
                  <Icons.CheckCircle className="w-8 h-8 text-emerald-500" />
                  <span>Message Sent Successfully!</span>
                  <span className="text-xs text-emerald-600 font-medium font-sans">
                    Thank you for reaching out. We will get back to you shortly.
                  </span>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">Name</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange transition-all"
                        placeholder="John Doe"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">Email</label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange transition-all"
                        placeholder="john@example.com"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">Subject</label>
                    <input
                      type="text"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange transition-all"
                      placeholder="Tool request / Feedback"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">Message</label>
                    <textarea
                      required
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange transition-all resize-none"
                      rows={3}
                      placeholder="Type your message details here..."
                    ></textarea>
                  </div>
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 bg-brand-orange hover:bg-brand-orange/95 text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm hover:shadow active:scale-[0.98] transition-all cursor-pointer"
                  >
                    <Icons.Send className="w-3.5 h-3.5" />
                    <span>Send Message</span>
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-stone-400 font-medium">
            <div className="flex items-center gap-2">
              <span className="font-serif font-black text-sm text-stone-700">TinyTools.net</span>
              <span>•</span>
              <span>© 2026 TinyTools. All rights reserved.</span>
            </div>

            <div className="flex gap-6">
              <a href="#footer" className="hover:text-brand-orange transition-colors">Privacy Policy</a>
              <a href="#footer" className="hover:text-brand-orange transition-colors">Terms of Service</a>
              <a href="#footer" className="hover:text-brand-orange transition-colors">Cookies Settings</a>
            </div>

            <div className="flex gap-4">
              <a href="#" className="p-1.5 bg-stone-50 text-stone-400 hover:text-brand-orange hover:bg-brand-cream border border-stone-100 rounded-lg transition-all" aria-label="Twitter">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a href="#" className="p-1.5 bg-stone-50 text-stone-400 hover:text-brand-orange hover:bg-brand-cream border border-stone-100 rounded-lg transition-all" aria-label="GitHub">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.137 20.164 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </footer>

      <ToolModal
        tool={selectedTool}
        isOpen={isModalOpen}
        onClose={handleCloseTool}
      />
    </div>
  );
}

export default HomePage;
