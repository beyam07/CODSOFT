import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const emptyQuestion = () => ({ questionText: "", options: ["", ""], correctOptionIndex: 0 });

export default function CreateQuiz() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [questions, setQuestions] = useState([emptyQuestion()]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const updateQuestion = (qIndex, field, value) => {
    const updated = [...questions];
    updated[qIndex] = { ...updated[qIndex], [field]: value };
    setQuestions(updated);
  };

  const updateOption = (qIndex, oIndex, value) => {
    const updated = [...questions];
    const options = [...updated[qIndex].options];
    options[oIndex] = value;
    updated[qIndex] = { ...updated[qIndex], options };
    setQuestions(updated);
  };

  const addOption = (qIndex) => {
    const updated = [...questions];
    if (updated[qIndex].options.length >= 6) return;
    updated[qIndex] = { ...updated[qIndex], options: [...updated[qIndex].options, ""] };
    setQuestions(updated);
  };

  const removeOption = (qIndex, oIndex) => {
    const updated = [...questions];
    if (updated[qIndex].options.length <= 2) return;
    const options = updated[qIndex].options.filter((_, i) => i !== oIndex);
    let correctOptionIndex = updated[qIndex].correctOptionIndex;
    if (correctOptionIndex >= options.length) correctOptionIndex = 0;
    else if (correctOptionIndex === oIndex) correctOptionIndex = 0;
    updated[qIndex] = { ...updated[qIndex], options, correctOptionIndex };
    setQuestions(updated);
  };

  const addQuestion = () => setQuestions([...questions, emptyQuestion()]);

  const removeQuestion = (qIndex) => {
    if (questions.length <= 1) return;
    setQuestions(questions.filter((_, i) => i !== qIndex));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Please give your quiz a title.");
      return;
    }
    for (const q of questions) {
      if (!q.questionText.trim()) {
        setError("Every question needs its own text.");
        return;
      }
      if (q.options.some((opt) => !opt.trim())) {
        setError("Every option needs some text — remove any empty ones.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await api.post("/quizzes", { title, description, category, questions });
      navigate(`/quizzes/${res.data.quiz._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create quiz");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold mb-6">Create a New Quiz</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-md px-4 py-2">
            {error}
          </p>
        )}

        {/* Quiz details */}
        <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Quiz Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
              placeholder="e.g. World Capitals Trivia"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
              placeholder="A short description of what this quiz covers"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
              placeholder="e.g. Geography"
            />
          </div>
        </div>

        {/* Questions */}
        {questions.map((q, qIndex) => (
          <div key={qIndex} className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Question {qIndex + 1}</h3>
              {questions.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeQuestion(qIndex)}
                  className="text-sm text-red-600 hover:underline"
                >
                  Remove question
                </button>
              )}
            </div>

            <input
              value={q.questionText}
              onChange={(e) => updateQuestion(qIndex, "questionText", e.target.value)}
              placeholder="Enter your question"
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            />

            <div className="space-y-2">
              <p className="text-sm font-medium">Options (select the correct answer)</p>
              {q.options.map((opt, oIndex) => (
                <div key={oIndex} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`correct-${qIndex}`}
                    checked={q.correctOptionIndex === oIndex}
                    onChange={() => updateQuestion(qIndex, "correctOptionIndex", oIndex)}
                  />
                  <input
                    value={opt}
                    onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                    placeholder={`Option ${oIndex + 1}`}
                    className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm"
                  />
                  {q.options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeOption(qIndex, oIndex)}
                      className="text-gray-400 hover:text-red-600 text-sm"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
              {q.options.length < 6 && (
                <button
                  type="button"
                  onClick={() => addOption(qIndex)}
                  className="text-sm text-brand-700 hover:underline"
                >
                  + Add option
                </button>
              )}
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={addQuestion}
          className="w-full border-2 border-dashed border-gray-300 text-gray-500 py-3 rounded-md hover:border-brand-600 hover:text-brand-700"
        >
          + Add Another Question
        </button>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-brand-600 text-white py-2.5 rounded-md hover:bg-brand-700 disabled:opacity-50"
        >
          {submitting ? "Publishing..." : "Publish Quiz"}
        </button>
      </form>
    </div>
  );
}
