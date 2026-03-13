import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Upload, Trash2, Loader2, Image as ImageIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import api from '@/utils/api';

const MediaManager = () => {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    type: 'image',
    url: '',
    caption: ''
  });

  useEffect(() => {
    fetchMedia();
  }, []);

  const fetchMedia = async () => {
    try {
      const response = await api.get('/admin/media');
      setMedia(response.data);
    } catch (error) {
      toast.error('Failed to fetch media');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.url) {
      toast.error('Please provide a URL');
      return;
    }

    try {
      setUploading(true);
      await api.post('/admin/media', formData);
      toast.success('Media added successfully!');
      setFormData({ type: 'image', url: '', caption: '' });
      fetchMedia();
    } catch (error) {
      toast.error('Failed to add media');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (mediaId) => {
    if (!confirm('Are you sure you want to delete this media?')) return;

    try {
      await api.delete(`/admin/media/${mediaId}`);
      toast.success('Media deleted successfully');
      fetchMedia();
    } catch (error) {
      toast.error('Failed to delete media');
    }
  };

  return (
    <div className="admin-container">
      <div className="min-h-screen px-8 lg:px-16 py-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Link to="/admin/dashboard" data-testid="back-to-dashboard">
              <Button className="bg-transparent border border-[#2C2C2C] text-[#2C2C2C] hover:bg-[#2C2C2C] hover:text-white">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-4xl font-bold text-[#2C2C2C]" data-testid="media-manager-title">
                Media Management
              </h1>
              <p className="text-[#66605B]">Upload and manage gallery content</p>
            </div>
          </div>

          {/* Upload Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-8 border border-[#E2E0D9] mb-12"
            data-testid="media-upload-form"
          >
            <h2 className="text-2xl font-bold text-[#2C2C2C] mb-6 flex items-center gap-2">
              <Upload className="w-6 h-6 text-[#C5A065]" />
              Add New Media
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-[#2C2C2C] mb-2 uppercase tracking-wider">
                    Media Type
                  </label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) => setFormData({ ...formData, type: value })}
                  >
                    <SelectTrigger data-testid="media-type-select" className="h-12">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="image">Image</SelectItem>
                      <SelectItem value="video">Video (YouTube/Vimeo)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label htmlFor="url" className="block text-sm font-semibold text-[#2C2C2C] mb-2 uppercase tracking-wider">
                    URL {formData.type === 'video' ? '(Embed URL)' : ''}
                  </label>
                  <Input
                    id="url"
                    value={formData.url}
                    onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                    placeholder={formData.type === 'video' ? 'https://www.youtube.com/embed/...' : 'https://...'}
                    required
                    data-testid="media-url-input"
                    className="h-12"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="caption" className="block text-sm font-semibold text-[#2C2C2C] mb-2 uppercase tracking-wider">
                  Caption (Optional)
                </label>
                <Textarea
                  id="caption"
                  value={formData.caption}
                  onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                  placeholder="Add a caption..."
                  rows={3}
                  data-testid="media-caption-input"
                />
              </div>
              <Button
                type="submit"
                disabled={uploading}
                data-testid="media-submit-button"
                className="bg-[#2C2C2C] text-white hover:bg-[#3C3C3C] h-12 px-8 uppercase tracking-widest text-xs font-semibold"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Adding...
                  </>
                ) : (
                  'Add Media'
                )}
              </Button>
            </form>
            <div className="mt-4 p-4 bg-[#F5F5F0] text-sm text-[#66605B]">
              <p><strong>Note:</strong> For videos, use YouTube or Vimeo embed URLs (e.g., https://www.youtube.com/embed/VIDEO_ID)</p>
              <p className="mt-1">For images, you can use any public image URL. Consider using cloud storage for better performance.</p>
            </div>
          </motion.div>

          {/* Media List */}
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-[#C5A065]" />
            </div>
          ) : media.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="media-list">
              {media.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="bg-white border border-[#E2E0D9] overflow-hidden"
                  data-testid={`media-item-${index}`}
                >
                  <div className="aspect-[4/3] bg-[#F5F5F0] flex items-center justify-center">
                    {item.type === 'video' ? (
                      <iframe
                        src={item.url}
                        title={item.caption}
                        className="w-full h-full object-cover"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      ></iframe>
                    ) : (
                      <img
                        src={item.url}
                        alt={item.caption || 'Media'}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <span className="inline-block px-2 py-1 bg-[#F5F5F0] text-xs font-semibold text-[#2C2C2C] uppercase mb-2">
                          {item.type}
                        </span>
                        {item.caption && (
                          <p className="text-sm text-[#66605B]">{item.caption}</p>
                        )}
                      </div>
                      <Button
                        onClick={() => handleDelete(item.id)}
                        data-testid={`delete-media-${index}`}
                        variant="destructive"
                        size="sm"
                        className="ml-2"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20" data-testid="no-media">
              <ImageIcon className="w-16 h-16 text-[#E8E6E1] mx-auto mb-4" />
              <p className="text-[#66605B]">No media uploaded yet. Add your first item above!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MediaManager;