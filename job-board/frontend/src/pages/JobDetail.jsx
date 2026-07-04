import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

function formatSalary(min, max) {
  if (!min && !max) return null;
  if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()}`;
  return `$${(min || max).toLocaleString()}`;
}

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/jobs/${id}`)
      .then((res) => setJob(res.data.job))
      .catch(() => setError("This job could not be found."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="text-center py-20 text-gray-500">Loading...</p>;
  if (error) return <p className="text-center py-20 text-red-600">{error}</p>;
  if (!job) return null;

  const salary = formatSalary(job.salaryMin, job.salaryMax);

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold">{job.title}</h1>
            <p className="text-gray-600 mt-1">{job.companyName}</p>
          </div>
          {job.featured && (
            <span className="text-xs font-medium bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
              Featured
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-3 mt-4 text-sm text-gray-500">
          <span className="bg-gray-100 px-3 py-1 rounded-full">{job.location}</span>
          <span className="bg-gray-100 px-3 py-1 rounded-full">{job.jobType}</span>
          {job.category && <span className="bg-gray-100 px-3 py-1 rounded-full">{job.category}</span>}
          {salary && <span className="bg-gray-100 px-3 py-1 rounded-full">{salary}</span>}
        </div>

        <div className="mt-6">
          <h2 className="font-semibold mb-2">Job Description</h2>
          <p className="text-gray-700 whitespace-pre-line">{job.description}</p>
        </div>

        {job.requirements && (
          <div className="mt-6">
            <h2 className="font-semibold mb-2">Requirements</h2>
            <p className="text-gray-700 whitespace-pre-line">{job.requirements}</p>
          </div>
        )}

        <div className="mt-8">
          {!user && (
            <Link
              to="/login"
              className="inline-block bg-brand-600 text-white px-6 py-3 rounded-md hover:bg-brand-700"
            >
              Log in to Apply
            </Link>
          )}
          {user && user.role === "candidate" && (
            <Link
              to={`/jobs/${job._id}/apply`}
              className="inline-block bg-brand-600 text-white px-6 py-3 rounded-md hover:bg-brand-700"
            >
              Apply Now
            </Link>
          )}
          {user && user.role === "employer" && (
            <p className="text-gray-500 text-sm">Employer accounts cannot apply to jobs.</p>
          )}
        </div>
      </div>
    </div>
  );
}
