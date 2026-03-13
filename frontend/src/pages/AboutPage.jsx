import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Info } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import api from '@/utils/api';

const AboutPage = () => {
  const [aboutContent, setAboutContent] = useState('');

  useEffect(() => {
    const fetchAbout = async () => {
      try {
        const response = await api.get('/content/about');
        setAboutContent(response.data.content);
      } catch (error) {
        console.error('Error fetching about content:', error);
      }
    };
    fetchAbout();
  }, []);

  const defaultContent = `Welcome to The Residency, where luxury meets comfort in perfect harmony. 

Our state-of-the-art facility offers residents a premium living experience with modern amenities, thoughtfully designed spaces, and a vibrant community atmosphere.

With attention to every detail, we've created an environment that feels like home while providing the convenience and elegance of upscale living.

Located in a prime area with easy access to essential services, shopping, dining, and entertainment, The Residency combines the best of both worlds – peaceful residential living with urban convenience.`;

  return (
    <div className="min-h-screen bg-[#F9F8F6]">
      <Navbar />
      
      <div className="pt-32 pb-24 px-8 lg:px-16">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h1 className="text-5xl lg:text-6xl font-bold text-[#2C2C2C] mb-4" data-testid="about-title">
              About Us
            </h1>
            <div className="w-24 h-1 bg-[#C5A065] mx-auto mb-6"></div>
            <p className="text-lg text-[#66605B] max-w-2xl mx-auto">
              Discover what makes The Residency special
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-white p-12 md:p-16 border border-[#E2E0D9]"
            data-testid="about-content"
          >
            <div className="flex items-start gap-4 mb-8">
              <Info className="w-8 h-8 text-[#C5A065] flex-shrink-0" />
              <div>
                <h2 className="text-2xl font-bold text-[#2C2C2C] mb-6">Our Story</h2>
                <div className="prose prose-lg max-w-none">
                  {(aboutContent || defaultContent).split('\n\n').map((paragraph, index) => (
                    <p key={index} className="text-[#66605B] leading-relaxed mb-6">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12 pt-12 border-t border-[#E2E0D9]">
              <div className="text-center">
                <h3 className="text-4xl font-bold text-[#C5A065] mb-2">500+</h3>
                <p className="text-[#66605B] uppercase tracking-wider text-sm">Happy Residents</p>
              </div>
              <div className="text-center">
                <h3 className="text-4xl font-bold text-[#C5A065] mb-2">24/7</h3>
                <p className="text-[#66605B] uppercase tracking-wider text-sm">Support Available</p>
              </div>
              <div className="text-center">
                <h3 className="text-4xl font-bold text-[#C5A065] mb-2">10+</h3>
                <p className="text-[#66605B] uppercase tracking-wider text-sm">Years Experience</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default AboutPage;