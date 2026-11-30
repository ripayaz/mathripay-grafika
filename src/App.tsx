import React from 'react';
import { MotionConfig } from 'motion/react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import Layout from './components/Layout';
import { AuthProvider } from './lib/auth';
import { ProgressProvider } from './lib/progress';
import AuthPage from './pages/AuthPage';
import CalculatorPage from './pages/CalculatorPage';
import Formulas from './pages/Formulas';
import Home from './pages/Home';
import MateriPage from './pages/MateriPage';
import MethodologyPage from './pages/MethodologyPage';
import Plotter from './pages/Plotter';
import Practice from './pages/Practice';
import Progress from './pages/Progress';
import ServicesCheckoutPage from './pages/ServicesCheckoutPage';
import TopicPage from './pages/TopicPage';
import VisitorsPage from './pages/VisitorsPage';

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <ProgressProvider>
            <BrowserRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/materi" element={<MateriPage />} />
                <Route path="/materi/:id" element={<TopicPage />} />
                <Route path="/plotter" element={<Plotter />} />
                <Route path="/kalkulator" element={<CalculatorPage />} />
                <Route path="/latihan" element={<Practice />} />
                <Route path="/rumus" element={<Formulas />} />
                <Route path="/metodologi" element={<MethodologyPage />} />
                <Route path="/layanan" element={<ServicesCheckoutPage />} />
                <Route path="/progres" element={<Progress />} />
                <Route path="/masuk" element={<AuthPage defaultMode="login" />} />
                <Route path="/daftar" element={<AuthPage defaultMode="signup" />} />
                <Route path="/kelola-studio-rifai" element={<VisitorsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </ProgressProvider>
      </AuthProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}

