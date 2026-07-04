import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function QuizDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [phase, setPhase] = useState("overview"); // overview | taking | results
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState(null);

  useEffect(() => {
    api
      .get(`/quizzes/${id}`)
      .then((res) => {
        setQuiz(res.data.quiz);
        setAnswers(new Array(res.data.quiz.questions.length).fill(null));
      })
      .catch(() => setError("This quiz could not be found."))
      .finally(() => setLoading(false));
  }, [id]);

  const startQuiz = () => {
    if (!user) {
      navigate("/login");
      return;
    }
    setPhase("taking");
    setCurrentIndex(0);
  };

  const selectAnswer = (optionIndex) => {
    const updated = [...answers];
    updated[currentIndex] = optionIndex;
    setAnswers(updated);
  };

  const goNext = () => setCurrentIndex((i) => Math.min(i + 1, quiz.questions.length - 1));
  const goPrev = () => setCurrentIndex((i) => Math.max(i - 1, 0));

  const handleSubmit = async () => {
    setError("");
    if (answers.some((a) => a === null)) {
      setError("Please answer every question before submitting.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post(`/quizzes/${id}/submit`, { answers });
      setResults(res.data);
      setPhase("results");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit quiz");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="text-center py-20 text-gray-500">Loading...</p>;
  if (error && !quiz) return <p className="text-center py-20 text-red-600">{error}</p>;
  if (!quiz) return null;

  // ---- Overview phase ----
  if (phase === "overview") {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <span className="text-xs font-medium bg-brand-100 text-brand-700 px-2 py-1 rounded-full">
            {quiz.category || "General"}
          </span>
          <h1 className="text-2xl font-bold mt-3">{quiz.title}</h1>
          {quiz.description && <p className="text-gray-600 mt-2">{quiz.description}</p>}
          <p className="text-sm text-gray-500 mt-4">
            {quiz.questions.length} question{quiz.questions.length === 1 ? "" : "s"}
            {quiz.creator?.name ? ` · created by ${quiz.creator.name}` : ""}
          </p>

          <button
            onClick={startQuiz}
            className="mt-6 bg-brand-600 text-white px-6 py-3 rounded-md hover:bg-brand-700"
          >
            {user ? "Start Quiz" : "Log in to Start Quiz"}
          </button>
        </div>
      </div>
    );
  }

  // ---- Taking phase: one question at a time ----
  if (phase === "taking") {
    const question = quiz.questions[currentIndex];
    const isLast = currentIndex === quiz.questions.length - 1;

    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-500 mb-1">
            <span>
              Question {currentIndex + 1} of {quiz.questions.length}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-brand-600 h-2 rounded-full transition-all"
              style={{ width: `${((currentIndex + 1) / quiz.questions.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6">
          {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
          <h2 className="font-semibold text-lg mb-4">{question.questionText}</h2>

          <div className="space-y-2">
            {question.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => selectAnswer(i)}
                className={`w-full text-left px-4 py-3 rounded-md border ${
                  answers[currentIndex] === i
                    ? "border-brand-600 bg-brand-50"
                    : "border-gray-300 hover:border-brand-600"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          <div className="flex justify-between mt-6">
            <button
              onClick={goPrev}
              disabled={currentIndex === 0}
              className="px-5 py-2 rounded-md border border-gray-300 disabled:opacity-40"
            >
              Previous
            </button>

            {!isLast && (
              <button
                onClick={goNext}
                disabled={answers[currentIndex] === null}
                className="px-5 py-2 rounded-md bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-40"
              >
                Next
              </button>
            )}
            {isLast && (
              <button
                onClick={handleSubmit}
                disabled={submitting || answers[currentIndex] === null}
                className="px-5 py-2 rounded-md bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-40"
              >
                {submitting ? "Submitting..." : "Submit Quiz"}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ---- Results phase ----
  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="bg-white border border-gray-200 rounded-lg p-6 text-center mb-6">
        <h1 className="text-2xl font-bold">Quiz Complete!</h1>
        <p className="text-4xl font-bold text-brand-600 mt-4">
          {results.score} / {results.total}
        </p>
        <p className="text-gray-500 mt-1">
          {Math.round((results.score / results.total) * 100)}% correct
        </p>
        <div className="flex justify-center gap-3 mt-6">
          <Link to="/quizzes" className="px-5 py-2 rounded-md border border-gray-300">
            Browse More Quizzes
          </Link>
          <Link to="/dashboard" className="px-5 py-2 rounded-md bg-brand-600 text-white hover:bg-brand-700">
            My Dashboard
          </Link>
        </div>
      </div>

      <h2 className="font-semibold text-lg mb-3">Review Your Answers</h2>
      <div className="space-y-3">
        {results.results.map((r, i) => (
          <div
            key={i}
            className={`bg-white border rounded-lg p-4 ${
              r.correct ? "border-green-200" : "border-red-200"
            }`}
          >
            <p className="font-medium mb-2">
              {i + 1}. {r.questionText}
            </p>
            <div className="space-y-1 text-sm">
              {r.options.map((opt, j) => {
                const isCorrect = j === r.correctOptionIndex;
                const isSelected = j === r.selectedOptionIndex;
                let classes = "px-3 py-1.5 rounded-md border ";
                if (isCorrect) classes += "border-green-500 bg-green-50 text-green-800";
                else if (isSelected && !isCorrect) classes += "border-red-500 bg-red-50 text-red-700";
                else classes += "border-gray-200 text-gray-500";
                return (
                  <div key={j} className={classes}>
                    {opt}
                    {isCorrect && " ✓"}
                    {isSelected && !isCorrect && " (your answer)"}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
