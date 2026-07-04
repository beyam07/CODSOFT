import { Link } from "react-router-dom";

function formatSalary(min, max) {
  if (!min && !max) return null;
  if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()}`;
  return `$${(min || max).toLocaleString()}`;
}

export default function JobCard({ job }) {
  const salary = formatSalary(job.salaryMin, job.salaryMax);

  return (
    <Link
      to={`/jobs/${job._id}`}
      className="block bg-white border border-gray-200 rounded-lg p-5 hover:border-brand-600 hover:shadow-sm transition"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-semibold text-lg text-gray-900">{job.title}</h3>
          <p className="text-gray-600">{job.companyName}</p>
        </div>
        {job.featured && (
          <span className="text-xs font-medium bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full whitespace-nowrap">
            Featured
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mt-3 text-sm text-gray-500">
        <span>{job.location}</span>
        <span>&middot;</span>
        <span>{job.jobType}</span>
        {salary && (
          <>
            <span>&middot;</span>
            <span>{salary}</span>
          </>
        )}
      </div>
    </Link>
  );
}
