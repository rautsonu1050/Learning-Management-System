import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import VideoUploader from '@/components/courses/VideoUploader';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import { AuthProvider } from '@/context/AuthContext';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import InstructorDashboard from '@/pages/instructor/Dashboard';

function VideoUploaderPreview() {
  const [videoUrl, setVideoUrl] = useState(
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4'
  );

  return (
    <DashboardLayout>
      <PageHeader
        title="VideoUploader Component Preview"
        subtitle="Stage 5 Live Preview — URL Input, Local File Picker & Video Player"
      />
      <section className="edu-card max-w-2xl p-6">
        <VideoUploader value={videoUrl} onChange={setVideoUrl} />
      </section>
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
          <Route path="*" element={<VideoUploaderPreview />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}