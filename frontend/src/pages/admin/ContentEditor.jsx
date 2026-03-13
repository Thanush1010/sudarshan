import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Save, Loader2, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import api from '@/utils/api';

const ContentEditor = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [contents, setContents] = useState({
    hero: '',
    about: ''
  });

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      const [heroRes, aboutRes] = await Promise.all([
        api.get('/admin/content/hero'),
        api.get('/admin/content/about')
      ]);
      setContents({
        hero: heroRes.data.content || '',
        about: aboutRes.data.content || ''
      });
    } catch (error) {
      toast.error('Failed to fetch content');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (section) => {
    try {
      setSaving(true);
      await api.put(`/admin/content/${section}`, {
        content: contents[section]
      });
      toast.success(`${section.charAt(0).toUpperCase() + section.slice(1)} content saved!`);
    } catch (error) {
      toast.error('Failed to save content');
    } finally {
      setSaving(false);
    }
  };

  const handleContentChange = (section, value) => {
    setContents({
      ...contents,
      [section]: value
    });
  };

  const sections = [
    { id: 'hero', label: 'Hero Section', description: 'Main headline on homepage' },
    { id: 'about', label: 'About Section', description: 'About page content' }
  ];

  return (
    <div className="admin-container">
      <div className="min-h-screen px-8 lg:px-16 py-12">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Link to="/admin/dashboard" data-testid="back-to-dashboard">
              <Button className="bg-transparent border border-[#2C2C2C] text-[#2C2C2C] hover:bg-[#2C2C2C] hover:text-white">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-4xl font-bold text-[#2C2C2C]" data-testid="content-editor-title">
                Content Editor
              </h1>
              <p className="text-[#66605B]">Edit website content and descriptions</p>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-[#C5A065]" />
            </div>
          ) : (
            <>
              {/* Section Tabs */}
              <div className="flex gap-2 mb-8 border-b border-[#E2E0D9]">
                {sections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    data-testid={`tab-${section.id}`}
                    className={`px-6 py-3 text-sm font-semibold uppercase tracking-wider transition-colors ${
                      activeSection === section.id
                        ? 'border-b-2 border-[#C5A065] text-[#C5A065]'
                        : 'text-[#66605B] hover:text-[#2C2C2C]'
                    }`}
                  >
                    {section.label}
                  </button>
                ))}
              </div>

              {/* Content Editor */}
              {sections.map((section) => (
                activeSection === section.id && (
                  <motion.div
                    key={section.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white p-8 border border-[#E2E0D9]"
                    data-testid={`content-section-${section.id}`}
                  >
                    <div className="flex items-start gap-4 mb-6">
                      <FileText className="w-6 h-6 text-[#C5A065] flex-shrink-0 mt-1" />
                      <div>
                        <h2 className="text-2xl font-bold text-[#2C2C2C] mb-2">
                          {section.label}
                        </h2>
                        <p className="text-[#66605B]">{section.description}</p>
                      </div>
                    </div>

                    <Textarea
                      value={contents[section.id]}
                      onChange={(e) => handleContentChange(section.id, e.target.value)}
                      placeholder={`Enter ${section.label.toLowerCase()} content...`}
                      rows={section.id === 'about' ? 15 : 5}
                      data-testid={`content-textarea-${section.id}`}
                      className="mb-6 font-mono text-sm"
                    />

                    <Button
                      onClick={() => handleSave(section.id)}
                      disabled={saving}
                      data-testid={`save-button-${section.id}`}
                      className="bg-[#2C2C2C] text-white hover:bg-[#3C3C3C] h-12 px-8 uppercase tracking-widest text-xs font-semibold"
                    >
                      {saving ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          Save Changes
                        </>
                      )}
                    </Button>

                    {section.id === 'about' && (
                      <div className="mt-6 p-4 bg-[#F5F5F0] text-sm text-[#66605B]">
                        <p><strong>Tip:</strong> Use double line breaks (\n\n) to separate paragraphs.</p>
                      </div>
                    )}
                  </motion.div>
                )
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContentEditor;