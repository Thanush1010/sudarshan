import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import api from '@/utils/api';

const HomePage = () => {
  const [heroContent, setHeroContent] = useState('');
  const [recentMedia, setRecentMedia] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [contentRes, mediaRes] = await Promise.all([
          api.get('/content/hero'),
          api.get('/gallery?limit=3')
        ]);
        setHeroContent(contentRes.data.content || 'Experience Luxury Living');
        setRecentMedia(mediaRes.data);
      } catch (error) {
        console.error('Error fetching home data:', error);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden" data-testid="hero-section">
        <div className="absolute inset-0 z-0">
          <LazyLoadImage
            src="https://images.unsplash.com/photo-1670791737578-cc9b605ae2eb?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzF8MHwxfHNlYXJjaHwxfHxlbGVnYW50JTIwYnVpbGRpbmclMjBleHRlcmlvciUyMG1vZGVybiUyMGFyY2hpdGVjdHVyZSUyMHN1bnNldHxlbnwwfHx8fDE3NzMzMzM5MTJ8MA&ixlib=rb-4.1.0&q=85"
            alt="Hero Background"
            effect="blur"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40"></div>
        </div>
        
        <div className="relative z-10 text-center px-8 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <Sparkles className="w-12 h-12 text-[#C5A065] mx-auto mb-6" />
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white mb-6 tracking-tight">
              {heroContent || 'The Residency'}
            </h1>
            <p className="text-lg sm:text-xl text-white/90 mb-8 max-w-2xl mx-auto leading-relaxed">
              Discover a sanctuary where elegance meets comfort. Your perfect home awaits.
            </p>
            <Link
              to="/gallery"
              data-testid="explore-button"
              className="inline-flex items-center gap-2 bg-[#C5A065] text-white px-8 py-4 text-xs uppercase tracking-widest font-semibold hover:bg-[#B08950] transition-all duration-300"
            >
              Explore Gallery
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Featured Section */}
      <section className="py-24 px-8 lg:px-16 bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl lg:text-5xl font-bold text-[#2C2C2C] mb-4">Welcome Home</h2>
            <div className="w-24 h-1 bg-[#C5A065] mx-auto"></div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: 'Luxury Living', description: 'Premium amenities and modern design for ultimate comfort' },
              { title: 'Prime Location', description: 'Conveniently located near essential services and attractions' },
              { title: 'Community', description: 'Join a vibrant community of residents in a peaceful environment' }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-[#F5F5F0] p-8 border-l-2 border-[#C5A065]"
              >
                <h3 className="text-xl font-bold text-[#2C2C2C] mb-3">{feature.title}</h3>
                <p className="text-[#66605B] leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Gallery Preview */}
      {recentMedia.length > 0 && (
        <section className="py-24 px-8 lg:px-16 bg-[#F9F8F6]">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-end mb-12">
              <div>
                <h2 className="text-4xl lg:text-5xl font-bold text-[#2C2C2C] mb-4">Gallery Highlights</h2>
                <div className="w-24 h-1 bg-[#C5A065]"></div>
              </div>
              <Link
                to="/gallery"
                data-testid="view-all-gallery"
                className="text-[#C5A065] hover:text-[#B08950] font-semibold uppercase tracking-widest text-xs transition-colors"
              >
                View All
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {recentMedia.slice(0, 3).map((media, index) => (
                <motion.div
                  key={media.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="group relative overflow-hidden bg-white border border-[#E2E0D9] hover:shadow-lg transition-all duration-500"
                  data-testid={`preview-media-${index}`}
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <LazyLoadImage
                      src={media.url}
                      alt={media.caption || 'Gallery image'}
                      effect="blur"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  {media.caption && (
                    <div className="p-4">
                      <p className="text-sm text-[#66605B]">{media.caption}</p>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-24 px-8 lg:px-16 bg-[#2C2C2C] text-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">Ready to Experience Luxury?</h2>
            <p className="text-lg text-[#D4C5B0] mb-8 leading-relaxed">
              Explore our facilities, read reviews from residents, and discover what makes us special.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/reviews"
                data-testid="cta-reviews"
                className="bg-[#C5A065] text-white px-8 py-4 text-xs uppercase tracking-widest font-semibold hover:bg-[#B08950] transition-all duration-300"
              >
                Read Reviews
              </Link>
              <Link
                to="/nearby"
                data-testid="cta-nearby"
                className="bg-transparent border border-white text-white px-8 py-4 text-xs uppercase tracking-widest font-semibold hover:bg-white hover:text-[#2C2C2C] transition-all duration-300"
              >
                Explore Nearby
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HomePage;