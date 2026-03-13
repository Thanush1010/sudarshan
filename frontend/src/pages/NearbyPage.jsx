import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, ExternalLink, Loader2 } from 'lucide-react';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import api from '@/utils/api';

const NearbyPage = () => {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    try {
      const response = await api.get('/locations');
      setLocations(response.data);
    } catch (error) {
      console.error('Error fetching locations:', error);
    } finally {
      setLoading(false);
    }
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
            <h1 className="text-5xl lg:text-6xl font-bold text-[#2C2C2C] mb-4" data-testid="nearby-title">
              Nearby Locations
            </h1>
            <div className="w-24 h-1 bg-[#C5A065] mx-auto mb-6"></div>
            <p className="text-lg text-[#66605B] max-w-2xl mx-auto">
              Discover essential services and attractions near our residency
            </p>
          </motion.div>

          {loading ? (
            <div className="flex justify-center items-center py-20" data-testid="nearby-loading">
              <Loader2 className="w-8 h-8 animate-spin text-[#C5A065]" />
            </div>
          ) : locations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" data-testid="locations-list">
              {locations.map((location, index) => (
                <motion.div
                  key={location.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="group bg-white border border-[#E2E0D9] overflow-hidden hover:shadow-lg transition-all duration-500"
                  data-testid={`location-item-${index}`}
                >
                  <div className="aspect-[16/10] overflow-hidden">
                    <LazyLoadImage
                      src={location.image_url}
                      alt={location.name}
                      effect="blur"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-[#2C2C2C] mb-3 flex items-start gap-2">
                      <MapPin className="w-5 h-5 text-[#C5A065] flex-shrink-0 mt-1" />
                      {location.name}
                    </h3>
                    <p className="text-[#66605B] leading-relaxed mb-4">
                      {location.description}
                    </p>
                    <a
                      href={location.maps_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid={`location-link-${index}`}
                      className="inline-flex items-center gap-2 text-[#C5A065] hover:text-[#B08950] font-semibold text-sm uppercase tracking-wider transition-colors"
                    >
                      Get Directions
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20" data-testid="no-locations">
              <MapPin className="w-16 h-16 text-[#E8E6E1] mx-auto mb-4" />
              <p className="text-[#66605B] text-lg">No nearby locations available at the moment.</p>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default NearbyPage;