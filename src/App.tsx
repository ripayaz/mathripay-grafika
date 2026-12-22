import React, { lazy } from 'react';
import { MotionConfig } from 'motion/react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import BrandSplash from './components/BrandSplash';
import ErrorBoundary from './components/ErrorBoundary';
import Layout from './components/Layout';
import { AuthProvider } from './lib/auth';
import { ProgressProvider } from './lib/progress';
import Home from './pages/Home';

const AuthPage = lazy(() => import('./pages/AuthPage'));
const CalculatorPage = lazy(() => import('./pages/CalculatorPage'));
const Formulas = lazy(() => import('./pages/Formulas'));
const MateriPage = lazy(() => import('./pages/MateriPage'));
const MethodologyPage = lazy(() => import('./pages/MethodologyPage'));
const Plotter = lazy(() => import('./pages/Plotter'));
const Practice = lazy(() => import('./pages/Practice'));
const Progress = lazy(() => import('./pages/Progress'));
const ServicesCheckoutPage = lazy(() => import('./pages/ServicesCheckoutPage'));
const TopicPage = lazy(() => import('./pages/TopicPage'));
const VisitorsPage = lazy(() => import('./pages/VisitorsPage'));

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <BrandSplash />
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

