import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

export default function Dashboard() {
  const [myQuizzes, setMyQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loadingQuizzes, setLoadingQuizzes] = useState(true);
  const [loadingAttempts, setLoadingAttempts] = useState(true);

  const loadQuizzes = () => {
    setLoadingQuizzes(true);
    api
      .get("/quizzes/mine")
      .then((res) => setMyQuizzes(res.data.quizzes))
      .finally(() => setLoadingQuizzes(false));
  };

  useEffect(() => {
    loadQuizzes();
    api
      .get("/attempts/mine")
      .then((res) => setAttempts(res.data.attempts))
      .finally(() => setLoadingAttempts(false));
  }, []);

  const handleDelete = async (quizId) => {
    if (!confirm("Delete this quiz? This cannot be undone.")) return;
    await api.delete(`/quizzes/${quizId}`);
    loadQuizzes();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold">My Dashboard</h1>
        <Link to="/create-quiz" className="bg-brand-600 text-white px-5 py-2.5 rounded-md hover:bg-brand-700">
          + Create a New Quiz
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* My quizzes */}
        <div>
          <h2 className="font-semibold text-lg mb-4">Quizzes I Created</h2>
          {loadingQuizzes && <p className="text-gray-500">Loading...</p>}
          {!loadingQuizzes && myQuizzes.length === 0 && (
            <p className="text-gray-500">You haven't created any quizzes yet.</p>
          )}
          <div className="space-y-3">
            {myQuizzes.map((quiz) => (
              <div
                key={quiz._id}
                className="bg-white border border-gray-200 rounded-lg p-4 flex items-center justify-between flex-wrap gap-2"
              >
                <div>
                  <Link to={`/quizzes/${quiz._id}`} className="font-medium hover:text-brand-700">
                    {quiz.title}
                  </Link>
                  <p className="text-sm text-gray-500">
                    {quiz.questionCount} question{quiz.questionCount === 1 ? "" : "s"} &middot;{" "}
                    {quiz.category || "General"}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(quiz._id)}
                  className="border border-gray-300 text-red-600 px-3 py-1.5 rounded-md text-sm hover:border-red-600"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Past attempts */}
        <div>
          <h2 className="font-semibold text-lg mb-4">Quizzes I've Taken</h2>
          {loadingAttempts && <p className="text-gray-500">Loading...</p>}
          {!loadingAttempts && attempts.length === 0 && (
            <p className="text-gray-500">
              You haven't taken any quizzes yet.{" "}
              <Link to="/quizzes" className="text-brand-700 hover:underline">
                Browse quizzes
              </Link>
            </p>
          )}
          <div className="space-y-3">
            {attempts.map((attempt) => (
              <div
                key={attempt._id}
                className="bg-white border border-gray-200 rounded-lg p-4 flex items-center justify-between flex-wrap gap-2"
              >
                <div>
                  <Link to={`/quizzes/${attempt.quiz?._id}`} className="font-medium hover:text-brand-700">
                    {attempt.quiz?.title || "Quiz deleted"}
                  </Link>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(attempt.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span className="text-sm font-medium bg-brand-100 text-brand-700 px-3 py-1 rounded-full">
                  {attempt.score} / {attempt.total}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
