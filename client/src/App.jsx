import { Routes, Route, Navigate } from "react-router-dom";

// ================= PUBLIC PAGES =================

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Home from "./pages/Home";

// ================= USER PAGES =================

import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";

import ResumeAnalyzer from "./pages/ResumeAnalyzer";
import MockInterview from "./pages/MockInterview";
import InterviewHistory from "./pages/InterviewHistory";
import InterviewAnalytics from "./pages/InterviewAnalytics";
import StudyPlanner from "./pages/StudyPlanner";

import CompanyExplorer from "./pages/CompanyExplorer";
import CompanyDetails from "./pages/CompanyDetails";

import CodeLab from "./pages/CodeLab";

import RoleExplorer from "./pages/RoleExplorer";
import InterviewExperience from "./pages/InterviewExperience";
import ApplicationTracker from "./pages/ApplicationTracker";
import PlacementReadiness from "./pages/PlacementReadiness";
import PlacementAnalytics from "./pages/PlacementAnalytics";
import PreparationHistory from "./pages/PreparationHistory";
import CompanyPreparation from "./pages/CompanyPreparation";
import SkillGapAnalyzer from "./pages/SkillGapAnalyzer";
import PlacementRecommendations from "./pages/PlacementRecommendations";

// ================= PROTECTED ROUTE =================

import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";

// ================= ADMIN =================

import AdminLogin from "./admin/AdminLogin";
import AdminLayout from "./admin/AdminLayout";

import AdminDashboard from "./admin/AdminDashboard";
import UserManagement from "./admin/UserManagement";
import CompanyManagement from "./admin/CompanyManagement";
import RoleManagement from "./admin/RoleManagement";
import RoadmapManagement from "./admin/RoadmapManagement";
import InterviewExperienceManagement from "./admin/InterviewExperienceManagement";
import ReportsManagement from "./admin/ReportsManagement";
import AnalyticsDashboard from "./admin/AnalyticsDashboard";
import Settings from "./admin/Settings";
import AdminProfile from "./admin/AdminProfile";

function RootRedirect() {
  const { loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFFBFC]">
        <p className="text-[#670D2F] font-semibold">Loading InterviewPath AI...</p>
      </div>
    );
  }

  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Home />;
}

function App() {
  return (
    <Routes>
      {/* ================= PUBLIC ROUTES ================= */}

      <Route
        path="/"
        element={<RootRedirect />}
      />

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/signup"
        element={<Signup />}
      />

      <Route
        path="/home"
        element={<Home />}
      />

      {/* ================= USER PROTECTED ROUTES ================= */}

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/resume-analyzer"
        element={
          <ProtectedRoute>
            <ResumeAnalyzer />
          </ProtectedRoute>
        }
      />

      <Route path="/interview-history" element={<ProtectedRoute><InterviewHistory /></ProtectedRoute>} />
      <Route path="/interview-analytics" element={<ProtectedRoute><InterviewAnalytics /></ProtectedRoute>} />

      <Route
        path="/mock-interview"
        element={
          <ProtectedRoute>
            <MockInterview />
          </ProtectedRoute>
        }
      />

      <Route
        path="/study-planner"
        element={
          <ProtectedRoute>
            <StudyPlanner />
          </ProtectedRoute>
        }
      />

      <Route
        path="/placement-readiness"
        element={
          <ProtectedRoute>
            <PlacementReadiness />
          </ProtectedRoute>
        }
      />

      <Route path="/preparation-history" element={<ProtectedRoute><PreparationHistory /></ProtectedRoute>} />\n      <Route path="/placement-recommendations" element={<ProtectedRoute><PlacementRecommendations /></ProtectedRoute>} />
      <Route path="/skill-gap" element={<ProtectedRoute><SkillGapAnalyzer /></ProtectedRoute>} />

      {/* ================= APPLICATION TRACKER ================= */}

      <Route
        path="/applications"
        element={
          <ProtectedRoute>
            <ApplicationTracker />
          </ProtectedRoute>
        }
      />

      {/* ================= COMPANY EXPLORER ================= */}

      <Route
        path="/companies"
        element={
          <ProtectedRoute>
            <CompanyExplorer />
          </ProtectedRoute>
        }
      />

      <Route
        path="/companies/:id"
        element={
          <ProtectedRoute>
            <CompanyDetails />
          </ProtectedRoute>
        }
      />

      <Route path="/companies/:id/prepare" element={<ProtectedRoute><CompanyPreparation /></ProtectedRoute>} />

      {/* ================= CODELAB ================= */}
      <Route path="/coding-practice" element={<ProtectedRoute><CodeLab /></ProtectedRoute>} />
      <Route path="/coding-practice/history" element={<Navigate to="/coding-practice" replace />} />
      <Route path="/history" element={<Navigate to="/interview-history" replace />} />
      <Route path="/interview-community" element={<Navigate to="/interview-experiences" replace />} />
      <Route path="/coding-practice/:id" element={<Navigate to="/coding-practice" replace />} />

      {/* ================= ROLE EXPLORER ================= */}

      <Route
        path="/role-explorer"
        element={
          <ProtectedRoute>
            <RoleExplorer />
          </ProtectedRoute>
        }
      />

      {/* ================= INTERVIEW EXPERIENCE COMMUNITY ================= */}

      <Route
        path="/interview-experiences"
        element={<InterviewExperience />}
      />

      {/* ================= ADMIN LOGIN ================= */}

      <Route
        path="/admin/login"
        element={<AdminLogin />}
      />

      {/* ================= ADMIN PANEL ================= */}

      <Route
        path="/admin"
        element={<AdminLayout />}
      >
        <Route
          index
          element={<AdminDashboard />}
        />

        <Route
          path="users"
          element={<UserManagement />}
        />

        <Route
          path="companies"
          element={<CompanyManagement />}
        />

        <Route
          path="roles"
          element={<RoleManagement />}
        />

        <Route
          path="roadmaps"
          element={<RoadmapManagement />}
        />

        <Route
          path="interviews"
          element={<InterviewExperienceManagement />}
        />

        <Route
          path="reports"
          element={<ReportsManagement />}
        />

        <Route
          path="analytics"
          element={<AnalyticsDashboard />}
        />

        <Route
          path="settings"
          element={<Settings />}
        />

        <Route
          path="profile"
          element={<AdminProfile />}
        />
      </Route>

      {/* ================= UNKNOWN ROUTES ================= */}

      <Route
        path="*"
        element={<Navigate to="/login" replace />}
      />
    </Routes>
  );
}

export default App;