import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api/axios";
import QuizCard from "../components/QuizCard";

export default function QuizListing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [q, setQ] = useState(searchParams.get("q") || "");

  const fetchQuizzes = (params = {}, pageNum = 1) => {
    setLoading(true);
    api
      .get("/quizzes", { params: { ...params, page: pageNum, limit: 9 } })
      .then((res) => {
        setQuizzes(res.data.quizzes);
        setPage(res.data.page);
        setPages(res.data.pages || 1);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchQuizzes({ q: searchParams.get("q") || undefined }, 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = {};
    if (q) params.q = q;
    setSearchParams(params);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold mb-6">Browse Quizzes</h1>

      <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-lg p-4 mb-8 flex gap-3">
        <input
          type="text"
          placeholder="Search by title, category, or keyword"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="flex-1 border border-gray-300 rounded-md px-3 py-2"
        />
        <button type="submit" className="bg-brand-600 text-white px-6 py-2 rounded-md hover:bg-brand-700">
          Search
        </button>
      </form>

      {loading && <p className="text-gray-500">Loading quizzes...</p>}
      {!loading && quizzes.length === 0 && (
        <p className="text-gray-500">No quizzes found. Be the first to create one!</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {quizzes.map((quiz) => (
          <QuizCard key={quiz._id} quiz={quiz} />
        ))}
      </div>

      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => fetchQuizzes({ q: q || undefined }, p)}
              className={`w-9 h-9 rounded-md border ${
                p === page
                  ? "bg-brand-600 text-white border-brand-600"
                  : "border-gray-300 text-gray-600 hover:border-brand-600"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
