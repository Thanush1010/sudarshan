import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, Loader2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import api from '@/utils/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const ReviewsPage = () => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    comment_text: ''
  });

  useEffect(() => {
    fetchComments();
  }, []);

  const fetchComments = async () => {
    try {
      const response = await api.get('/comments?limit=50');
      setComments(response.data);
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.comment_text) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/comments', formData);
      toast.success('Review submitted! It will appear after moderation.');
      setFormData({ name: '', email: '', comment_text: '' });
    } catch (error) {
      if (error.response?.status === 429) {
        toast.error('Too many submissions. Please try again later.');
      } else {
        toast.error('Failed to submit review. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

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
            <h1 className="text-5xl lg:text-6xl font-bold text-[#2C2C2C] mb-4" data-testid="reviews-title">
              Resident Reviews
            </h1>
            <div className="w-24 h-1 bg-[#C5A065] mx-auto mb-6"></div>
            <p className="text-lg text-[#66605B] max-w-2xl mx-auto">
              Hear from our residents about their experience
            </p>
          </motion.div>

          {/* Submit Review Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-white p-8 md:p-12 border border-[#E2E0D9] mb-16"
            data-testid="review-form"
          >
            <h2 className="text-2xl font-bold text-[#2C2C2C] mb-6 flex items-center gap-2">
              <MessageCircle className="w-6 h-6 text-[#C5A065]" />
              Share Your Experience
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-semibold text-[#2C2C2C] mb-2 uppercase tracking-wider">
                    Your Name
                  </label>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="John Doe"
                    required
                    data-testid="review-name-input"
                    className="h-12 bg-white/50 border-b border-[#E2E0D9] focus:border-[#2C2C2C] rounded-none"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-[#2C2C2C] mb-2 uppercase tracking-wider">
                    Your Email
                  </label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="john@example.com"
                    required
                    data-testid="review-email-input"
                    className="h-12 bg-white/50 border-b border-[#E2E0D9] focus:border-[#2C2C2C] rounded-none"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="comment_text" className="block text-sm font-semibold text-[#2C2C2C] mb-2 uppercase tracking-wider">
                  Your Review
                </label>
                <Textarea
                  id="comment_text"
                  name="comment_text"
                  value={formData.comment_text}
                  onChange={handleInputChange}
                  placeholder="Share your thoughts about The Residency..."
                  rows={6}
                  required
                  data-testid="review-text-input"
                  className="bg-white/50 border border-[#E2E0D9] focus:border-[#2C2C2C] rounded-none"
                />
              </div>
              <Button
                type="submit"
                disabled={submitting}
                data-testid="review-submit-button"
                className="bg-[#2C2C2C] text-white hover:bg-[#3C3C3C] h-12 px-8 uppercase tracking-widest text-xs font-semibold transition-all duration-300"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Submit Review'
                )}
              </Button>
              <p className="text-xs text-[#66605B] mt-2">
                Your review will be visible after moderation by our team.
              </p>
            </form>
          </motion.div>

          {/* Comments List */}
          {loading ? (
            <div className="flex justify-center items-center py-20" data-testid="reviews-loading">
              <Loader2 className="w-8 h-8 animate-spin text-[#C5A065]" />
            </div>
          ) : comments.length > 0 ? (
            <div className="space-y-8" data-testid="reviews-list">
              {comments.map((comment, index) => (
                <motion.div
                  key={comment.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  viewport={{ once: true }}
                  className="bg-[#F5F5F0] p-8 border-l-2 border-[#C5A065]/50"
                  data-testid={`review-item-${index}`}
                >
                  <p className="text-lg italic text-[#2C2C2C] leading-relaxed mb-4 font-serif">
                    "{comment.comment_text}"
                  </p>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-[#2C2C2C]">{comment.name}</p>
                      <p className="text-sm text-[#66605B]">
                        {new Date(comment.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20" data-testid="no-reviews">
              <MessageCircle className="w-16 h-16 text-[#E8E6E1] mx-auto mb-4" />
              <p className="text-[#66605B] text-lg">No reviews yet. Be the first to share your experience!</p>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default ReviewsPage;