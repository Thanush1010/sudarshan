import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, Images, MessageSquare, MapPin, FileText, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const AdminDashboard = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    toast.success('Logged out successfully');
    navigate('/admin/login');
  };

  const menuItems = [
    {
      icon: Images,
      title: 'Media Management',
      description: 'Upload and manage gallery images and videos',
      path: '/admin/media',
      color: '#C5A065'
    },
    {
      icon: MessageSquare,
      title: 'Comment Moderation',
      description: 'Review and approve pending comments',
      path: '/admin/comments',
      color: '#C5A065'
    },
    {
      icon: MapPin,
      title: 'Nearby Locations',
      description: 'Manage nearby places and attractions',
      path: '/admin/locations',
      color: '#C5A065'
    },
    {
      icon: FileText,
      title: 'Content Editor',
      description: 'Edit website content and descriptions',
      path: '/admin/content',
      color: '#C5A065'
    }
  ];

  return (
    <div className="admin-container">
      <div className="min-h-screen px-8 lg:px-16 py-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <div>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-4xl font-bold text-[#2C2C2C] mb-2"
                data-testid="admin-dashboard-title"
              >
                Admin Dashboard
              </motion.h1>
              <p className="text-[#66605B]">Manage your residency website</p>
            </div>
            <Button
              onClick={handleLogout}
              data-testid="logout-button"
              className="bg-transparent border border-[#2C2C2C] text-[#2C2C2C] hover:bg-[#2C2C2C] hover:text-white h-12 px-6 uppercase tracking-widest text-xs font-semibold"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.path}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <Link
                    to={item.path}
                    data-testid={`menu-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                    className="block bg-white p-8 border border-[#E2E0D9] hover:shadow-lg transition-all duration-300 group"
                  >
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-[#F5F5F0] group-hover:bg-[#C5A065] transition-colors">
                        <Icon className="w-6 h-6 text-[#2C2C2C] group-hover:text-white transition-colors" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-[#2C2C2C] mb-2">
                          {item.title}
                        </h3>
                        <p className="text-[#66605B]">{item.description}</p>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            className="mt-8 bg-[#F5F5F0] p-8 border-l-4 border-[#C5A065]"
          >
            <h3 className="text-lg font-bold text-[#2C2C2C] mb-2 flex items-center gap-2">
              <LayoutDashboard className="w-5 h-5" />
              Quick Tips
            </h3>
            <ul className="space-y-2 text-[#66605B]">
              <li>• Upload high-quality images to showcase your residency</li>
              <li>• Regularly review and respond to pending comments</li>
              <li>• Keep nearby locations updated with accurate information</li>
              <li>• Update content to reflect any changes or new features</li>
            </ul>
          </motion.div>

          <div className="mt-8 text-center">
            <Link
              to="/"
              className="text-[#C5A065] hover:text-[#B08950] font-semibold uppercase tracking-widest text-sm transition-colors"
              data-testid="view-public-site"
            >
              View Public Site →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;