import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-16">
        <Link to="/" className="text-xl font-bold text-brand-700">
          JobBoard
        </Link>

        <div className="flex items-center gap-4 text-sm">
          <Link to="/jobs" className="text-gray-600 hover:text-brand-700">
            Browse Jobs
          </Link>

          {!user && (
            <>
              <Link to="/login" className="text-gray-600 hover:text-brand-700">
                Log In
              </Link>
              <Link
                to="/register"
                className="bg-brand-600 text-white px-4 py-2 rounded-md hover:bg-brand-700"
              >
                Sign Up
              </Link>
            </>
          )}

          {user && user.role === "employer" && (
            <Link to="/employer/dashboard" className="text-gray-600 hover:text-brand-700">
              Employer Dashboard
            </Link>
          )}

          {user && user.role === "candidate" && (
            <Link to="/candidate/dashboard" className="text-gray-600 hover:text-brand-700">
              My Dashboard
            </Link>
          )}

          {user && (
            <button
              onClick={handleLogout}
              className="text-gray-600 hover:text-red-600 border border-gray-300 px-3 py-1.5 rounded-md"
            >
              Log Out
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
