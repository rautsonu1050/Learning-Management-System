import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import CourseForm from '@/components/courses/CourseForm';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import { AuthProvider } from '@/context/AuthContext';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import InstructorDashboard from '@/pages/instructor/Dashboard';

function CourseFormPreview() {
  const [submittedPayload, setSubmittedPayload] = useState(null);

  return (
    <DashboardLayout>
      <PageHeader
        title="CourseForm Component Preview"
        subtitle="Stage 5 Live Preview — Validate & test course creation form"
      />

      <div className="edu-card p-6">
        <CourseForm
          submitLabel="Create Course (Preview)"
          onSubmit={async (values) => {
            setSubmittedPayload(values);
          }}
        />
      </div>

      {submittedPayload && (
        <section className="edu-card space-y-2 p-5">
          <h2 className="text-sm font-semibold text-heading">Submitted Form Payload</h2>
          <pre className="overflow-x-auto rounded-[10px] bg-background p-3 text-xs text-text-primary">
            {JSON.stringify(submittedPayload, null, 2)}
          </pre>
        </section>
      )}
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
          <Route path="*" element={<CourseFormPreview />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}