import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { SocketProvider } from './context/SocketContext';

import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';

import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ProblemsList } from './pages/ProblemsList';
import { ProblemWorkspace } from './pages/ProblemWorkspace';
import { SubmissionsList } from './pages/SubmissionsList';
import { SubmissionDetail } from './pages/SubmissionDetail';
import { ContestsList } from './pages/ContestsList';
import { ContestWorkspace } from './pages/ContestWorkspace';
import { Leaderboard } from './pages/Leaderboard';
import { Profile } from './pages/Profile';
import { Analytics } from './pages/Analytics';
import { AdminDashboard } from './pages/AdminDashboard';
import { NotFound } from './pages/NotFound';

// Protected Admin Route Guard
const AdminRoute = ({ children }) => {
  const { user, isAdmin, loading } = useAuth();
  if (loading) return null;
  if (!user || !isAdmin) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// Protected User Route Guard
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <ThemeProvider>
          <SocketProvider>
            <div className="min-h-screen flex flex-col bg-[#0b0f19] text-slate-100 transition-colors selection:bg-indigo-500/30">
              <Navbar />
              <main className="flex-1 flex flex-col">
                <Routes>
                  <Route path="/" element={<><Home /><Footer /></>} />
                  <Route path="/login" element={<><Login /><Footer /></>} />
                  <Route path="/register" element={<><Register /><Footer /></>} />
                  <Route path="/problems" element={<><ProblemsList /><Footer /></>} />
                  
                  {/* Dedicated Workspace View (full screen IDE without footer) */}
                  <Route path="/problems/:slug" element={<ProblemWorkspace />} />

                  <Route path="/submissions" element={<><SubmissionsList /><Footer /></>} />
                  <Route path="/submissions/:id" element={<><SubmissionDetail /><Footer /></>} />
                  <Route path="/contests" element={<><ContestsList /><Footer /></>} />
                  <Route path="/contests/:slug" element={<><ContestWorkspace /><Footer /></>} />
                  <Route path="/leaderboard" element={<><Leaderboard /><Footer /></>} />
                  <Route path="/profile/:username" element={<><Profile /><Footer /></>} />
                  <Route path="/analytics/:username" element={<><Analytics /><Footer /></>} />

                  {/* Admin Route */}
                  <Route
                    path="/admin"
                    element={
                      <AdminRoute>
                        <AdminDashboard />
                        <Footer />
                      </AdminRoute>
                    }
                  />

                  <Route path="*" element={<><NotFound /><Footer /></>} />
                </Routes>
              </main>
            </div>
          </SocketProvider>
        </ThemeProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
