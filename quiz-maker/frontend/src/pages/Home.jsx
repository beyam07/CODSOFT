import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();

  return (
    <div>
      <section className="bg-brand-600 text-white">
        <div className="max-w-6xl mx-auto px-4 py-20 text-center">
          <h1 className="text-3xl md:text-4xl font-bold">Welcome to QuizMaker</h1>
          <p className="mt-3 text-brand-100 max-w-xl mx-auto">
            Create your own quizzes in minutes, or test your knowledge with quizzes made by others —
            and get your score instantly.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to={user ? "/create-quiz" : "/register"}
              className="bg-white text-brand-700 font-medium px-6 py-3 rounded-md hover:bg-brand-50"
            >
              ✏️ Create a Quiz
            </Link>
            <Link
              to="/quizzes"
              className="bg-brand-700 text-white font-medium px-6 py-3 rounded-md border border-white/30 hover:bg-brand-700/80"
            >
              📝 Take a Quiz
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-14">
        <h2 className="text-2xl font-semibold mb-6 text-center">How it works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
            <div className="text-3xl mb-2">🧩</div>
            <h3 className="font-semibold mb-1">Build a Quiz</h3>
            <p className="text-sm text-gray-500">
              Add your own questions with multiple-choice options and mark the correct answer.
            </p>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
            <div className="text-3xl mb-2">🙋</div>
            <h3 className="font-semibold mb-1">Take a Quiz</h3>
            <p className="text-sm text-gray-500">
              Browse quizzes from other users and answer questions one at a time.
            </p>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
            <div className="text-3xl mb-2">📊</div>
            <h3 className="font-semibold mb-1">Get Instant Feedback</h3>
            <p className="text-sm text-gray-500">
              See your score and the correct answers as soon as you finish.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
