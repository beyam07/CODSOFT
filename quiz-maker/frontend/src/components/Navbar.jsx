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
          QuizMaker
        </Link>

        <div className="flex items-center gap-4 text-sm">
          <Link to="/quizzes" className="text-gray-600 hover:text-brand-700">
            Browse Quizzes
          </Link>

          {user && (
            <Link to="/create-quiz" className="text-gray-600 hover:text-brand-700">
              Create Quiz
            </Link>
          )}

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

          {user && (
            <>
              <Link to="/dashboard" className="text-gray-600 hover:text-brand-700">
                My Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="text-gray-600 hover:text-red-600 border border-gray-300 px-3 py-1.5 rounded-md"
              >
                Log Out
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
