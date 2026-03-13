import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogIn, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import api from '@/utils/api';

const AdminLogin = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      const response = await api.post('/auth/login', formData);
      localStorage.setItem('admin_token', response.data.access_token);
      toast.success('Login successful!');
      navigate('/admin/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="min-h-screen bg-[#F9F8F6] flex items-center justify-center px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        <div className="bg-white p-12 border border-[#E2E0D9] shadow-lg">
          <div className="text-center mb-8">
            <LogIn className="w-12 h-12 text-[#C5A065] mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-[#2C2C2C] mb-2" data-testid="admin-login-title">
              Admin Login
            </h1>
            <p className="text-[#66605B]">Access the dashboard</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6" data-testid="admin-login-form">
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-[#2C2C2C] mb-2 uppercase tracking-wider">
                Email
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="admin@theresidency.com"
                required
                data-testid="admin-email-input"
                className="h-12 bg-white/50 border-b border-[#E2E0D9] focus:border-[#2C2C2C] rounded-none"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-[#2C2C2C] mb-2 uppercase tracking-wider">
                Password
              </label>
              <Input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="••••••••"
                required
                data-testid="admin-password-input"
                className="h-12 bg-white/50 border-b border-[#E2E0D9] focus:border-[#2C2C2C] rounded-none"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              data-testid="admin-login-button"
              className="w-full bg-[#2C2C2C] text-white hover:bg-[#3C3C3C] h-12 uppercase tracking-widest text-xs font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Logging in...
                </>
              ) : (
                'Login'
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-xs text-[#66605B]">
              Need an account? Contact your administrator.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminLogin;