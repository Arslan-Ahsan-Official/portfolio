
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import Admin from "./Admin";
import User from "./User";
import Login from "./Login";

// Check admin authentication
function isAdminLoggedIn() {
  const token = sessionStorage.getItem("adminToken");
  const user = sessionStorage.getItem("adminUser");

  if (!token || !user) {
    return false;
  }

  try {
    const admin = JSON.parse(user);

    return admin.role === "admin";
  } catch {
    return false;
  }
}

// Protected Admin Routes
function ProtectedAdmin({ children }) {
  const location = useLocation();

  if (!isAdminLoggedIn()) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return children;
}

// Application Routes
function AppRoutes() {
  return (
    <Routes>
      {/* Public Portfolio */}
      <Route path="/" element={<User />} />

      {/* Login */}
      <Route path="/login" element={<Login />} />

      {/* Admin Dashboard */}
      <Route
        path="/admin"
        element={
          <ProtectedAdmin>
            <Admin />
          </ProtectedAdmin>
        }
      />

      {/* Admin User View */}
      <Route
        path="/admin/user-view"
        element={
          <ProtectedAdmin>
            <User />
          </ProtectedAdmin>
        }
      />

      {/* Invalid Routes */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

// Main App
export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
