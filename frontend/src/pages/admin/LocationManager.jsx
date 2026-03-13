import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, Edit, Trash2, Loader2, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import api from '@/utils/api';

const LocationManager = () => {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image_url: '',
    maps_link: '',
    display_order: 0
  });

  useEffect(() => {
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    try {
      const response = await api.get('/admin/locations');
      setLocations(response.data);
    } catch (error) {
      toast.error('Failed to fetch locations');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      image_url: '',
      maps_link: '',
      display_order: 0
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      if (editingId) {
        await api.put(`/admin/locations/${editingId}`, formData);
        toast.success('Location updated!');
      } else {
        await api.post('/admin/locations', formData);
        toast.success('Location added!');
      }
      resetForm();
      fetchLocations();
    } catch (error) {
      toast.error('Failed to save location');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (location) => {
    setFormData({
      name: location.name,
      description: location.description,
      image_url: location.image_url,
      maps_link: location.maps_link,
      display_order: location.display_order
    });
    setEditingId(location.id);
    setShowForm(true);
  };

  const handleDelete = async (locationId) => {
    if (!confirm('Are you sure you want to delete this location?')) return;

    try {
      await api.delete(`/admin/locations/${locationId}`);
      toast.success('Location deleted');
      fetchLocations();
    } catch (error) {
      toast.error('Failed to delete location');
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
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
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-[#2C2C2C]" data-testid="location-manager-title">
                Nearby Locations
              </h1>
              <p className="text-[#66605B]">Manage places around the residency</p>
            </div>
            <Button
              onClick={() => setShowForm(!showForm)}
              data-testid="add-location-button"
              className="bg-[#C5A065] text-white hover:bg-[#B08950] h-12 px-6 uppercase tracking-widest text-xs font-semibold"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Location
            </Button>
          </div>

          {/* Form */}
          {showForm && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-8 border border-[#E2E0D9] mb-12"
              data-testid="location-form"
            >
              <h2 className="text-2xl font-bold text-[#2C2C2C] mb-6">
                {editingId ? 'Edit Location' : 'Add New Location'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-semibold text-[#2C2C2C] mb-2 uppercase tracking-wider">
                      Location Name
                    </label>
                    <Input
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Shopping Mall"
                      required
                      data-testid="location-name-input"
                      className="h-12"
                    />
                  </div>
                  <div>
                    <label htmlFor="display_order" className="block text-sm font-semibold text-[#2C2C2C] mb-2 uppercase tracking-wider">
                      Display Order
                    </label>
                    <Input
                      id="display_order"
                      name="display_order"
                      type="number"
                      value={formData.display_order}
                      onChange={handleInputChange}
                      placeholder="0"
                      data-testid="location-order-input"
                      className="h-12"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="description" className="block text-sm font-semibold text-[#2C2C2C] mb-2 uppercase tracking-wider">
                    Description
                  </label>
                  <Textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Describe the location..."
                    rows={3}
                    required
                    data-testid="location-description-input"
                  />
                </div>
                <div>
                  <label htmlFor="image_url" className="block text-sm font-semibold text-[#2C2C2C] mb-2 uppercase tracking-wider">
                    Image URL
                  </label>
                  <Input
                    id="image_url"
                    name="image_url"
                    value={formData.image_url}
                    onChange={handleInputChange}
                    placeholder="https://..."
                    required
                    data-testid="location-image-input"
                    className="h-12"
                  />
                </div>
                <div>
                  <label htmlFor="maps_link" className="block text-sm font-semibold text-[#2C2C2C] mb-2 uppercase tracking-wider">
                    Google Maps Link
                  </label>
                  <Input
                    id="maps_link"
                    name="maps_link"
                    value={formData.maps_link}
                    onChange={handleInputChange}
                    placeholder="https://maps.google.com/..."
                    required
                    data-testid="location-maps-input"
                    className="h-12"
                  />
                </div>
                <div className="flex gap-3">
                  <Button
                    type="submit"
                    disabled={submitting}
                    data-testid="location-submit-button"
                    className="bg-[#2C2C2C] text-white hover:bg-[#3C3C3C] h-12 px-8 uppercase tracking-widest text-xs font-semibold"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : editingId ? (
                      'Update Location'
                    ) : (
                      'Add Location'
                    )}
                  </Button>
                  <Button
                    type="button"
                    onClick={resetForm}
                    data-testid="location-cancel-button"
                    className="bg-transparent border border-[#2C2C2C] text-[#2C2C2C] hover:bg-[#2C2C2C] hover:text-white h-12 px-8 uppercase tracking-widest text-xs font-semibold"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </motion.div>
          )}

          {/* Locations List */}
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-[#C5A065]" />
            </div>
          ) : locations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="locations-list">
              {locations.map((location, index) => (
                <motion.div
                  key={location.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="bg-white border border-[#E2E0D9] overflow-hidden"
                  data-testid={`location-item-${index}`}
                >
                  <div className="aspect-[16/10] overflow-hidden">
                    <img
                      src={location.image_url}
                      alt={location.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-[#2C2C2C] mb-2">{location.name}</h3>
                    <p className="text-sm text-[#66605B] mb-4 line-clamp-2">{location.description}</p>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleEdit(location)}
                        data-testid={`edit-location-${index}`}
                        size="sm"
                        className="flex-1"
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        onClick={() => handleDelete(location.id)}
                        data-testid={`delete-location-${index}`}
                        variant="destructive"
                        size="sm"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20" data-testid="no-locations">
              <MapPin className="w-16 h-16 text-[#E8E6E1] mx-auto mb-4" />
              <p className="text-[#66605B]">No locations added yet. Click "Add Location" to get started!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LocationManager;