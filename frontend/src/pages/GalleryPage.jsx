import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import api from '@/utils/api';
import { Loader2 } from 'lucide-react';

const GalleryPage = () => {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    fetchMedia();
  }, []);

  const fetchMedia = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/gallery?skip=${page * 20}&limit=20`);
      if (response.data.length < 20) {
        setHasMore(false);
      }
      setMedia([...media, ...response.data]);
    } catch (error) {
      console.error('Error fetching gallery:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMore = () => {
    setPage(page + 1);
    fetchMedia();
  };

  return (
    <div className="min-h-screen bg-[#F9F8F6]">
      <Navbar />
      
      <div className="pt-32 pb-24 px-8 lg:px-16">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h1 className="text-5xl lg:text-6xl font-bold text-[#2C2C2C] mb-4" data-testid="gallery-title">
              Our Gallery
            </h1>
            <div className="w-24 h-1 bg-[#C5A065] mx-auto mb-6"></div>
            <p className="text-lg text-[#66605B] max-w-2xl mx-auto">
              Take a visual tour of our beautiful residency
            </p>
          </motion.div>

          {loading && media.length === 0 ? (
            <div className="flex justify-center items-center py-20" data-testid="gallery-loading">
              <Loader2 className="w-8 h-8 animate-spin text-[#C5A065]" />
            </div>
          ) : (
            <>
              <div className="bento-grid">
                {media.map((item, index) => {
                  const isHero = index % 8 === 0;
                  const isTall = index % 8 === 1;
                  const gridClass = isHero ? 'bento-hero' : isTall ? 'bento-tall' : 'bento-square';

                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.5 }}
                      viewport={{ once: true }}
                      className={`group relative overflow-hidden bg-white border border-[#E2E0D9] ${gridClass}`}
                      data-testid={`gallery-item-${index}`}
                    >
                      <div className="w-full h-full overflow-hidden">
                        {item.type === 'video' ? (
                          <div className="w-full h-full">
                            <iframe
                              src={item.url}
                              title={item.caption || 'Video'}
                              className="w-full h-full object-cover"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            ></iframe>
                          </div>
                        ) : (
                          <LazyLoadImage
                            src={item.url}
                            alt={item.caption || 'Gallery image'}
                            effect="blur"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        )}
                      </div>
                      {item.caption && (
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6">
                          <p className="text-white text-sm font-medium">{item.caption}</p>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>

              {hasMore && (
                <div className="text-center mt-12">
                  <button
                    onClick={loadMore}
                    disabled={loading}
                    data-testid="load-more-button"
                    className="bg-[#2C2C2C] text-white px-8 py-4 text-xs uppercase tracking-widest font-semibold hover:bg-[#3C3C3C] transition-all duration-300 disabled:opacity-50"
                  >
                    {loading ? 'Loading...' : 'Load More'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default GalleryPage;