import { Link } from "react-router-dom";

export default function QuizCard({ quiz }) {
  return (
    <Link
      to={`/quizzes/${quiz._id}`}
      className="block bg-white border border-gray-200 rounded-lg p-5 hover:border-brand-600 hover:shadow-sm transition"
    >
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-semibold text-lg text-gray-900">{quiz.title}</h3>
        <span className="text-xs font-medium bg-brand-100 text-brand-700 px-2 py-1 rounded-full whitespace-nowrap">
          {quiz.category || "General"}
        </span>
      </div>

      {quiz.description && (
        <p className="text-sm text-gray-500 mt-2 line-clamp-2">{quiz.description}</p>
      )}

      <div className="flex flex-wrap gap-2 mt-3 text-sm text-gray-500">
        <span>{quiz.questionCount} question{quiz.questionCount === 1 ? "" : "s"}</span>
        {quiz.creator?.name && (
          <>
            <span>&middot;</span>
            <span>by {quiz.creator.name}</span>
          </>
        )}
      </div>
    </Link>
  );
}
