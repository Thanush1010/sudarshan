import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import HomePage from '@/pages/HomePage';
import GalleryPage from '@/pages/GalleryPage';
import ReviewsPage from '@/pages/ReviewsPage';
import NearbyPage from '@/pages/NearbyPage';
import AboutPage from '@/pages/AboutPage';
import AdminLogin from '@/pages/admin/AdminLogin';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import MediaManager from '@/pages/admin/MediaManager';
import CommentModeration from '@/pages/admin/CommentModeration';
import LocationManager from '@/pages/admin/LocationManager';
import ContentEditor from '@/pages/admin/ContentEditor';
import PrivateRoute from '@/components/PrivateRoute';
import '@/App.css';

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/reviews" element={<ReviewsPage />} />
          <Route path="/nearby" element={<NearbyPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin/dashboard"
            element={
              <PrivateRoute>
                <AdminDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/media"
            element={
              <PrivateRoute>
                <MediaManager />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/comments"
            element={
              <PrivateRoute>
                <CommentModeration />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/locations"
            element={
              <PrivateRoute>
                <LocationManager />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/content"
            element={
              <PrivateRoute>
                <ContentEditor />
              </PrivateRoute>
            }
          />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </div>
  );
}

export default App;