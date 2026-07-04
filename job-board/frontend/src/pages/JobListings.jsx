import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api/axios";
import JobCard from "../components/JobCard";

export default function JobListings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [jobType, setJobType] = useState(searchParams.get("jobType") || "");

  const fetchJobs = (params = {}, pageNum = 1) => {
    setLoading(true);
    api
      .get("/jobs", { params: { ...params, page: pageNum, limit: 9 } })
      .then((res) => {
        setJobs(res.data.jobs);
        setPage(res.data.page);
        setPages(res.data.pages || 1);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const params = {
      q: searchParams.get("q") || undefined,
      location: searchParams.get("location") || undefined,
      jobType: searchParams.get("jobType") || undefined,
    };
    fetchJobs(params, 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = {};
    if (q) params.q = q;
    if (location) params.location = location;
    if (jobType) params.jobType = jobType;
    setSearchParams(params);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold mb-6">Browse Jobs</h1>

      {/* Search / filter bar */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-gray-200 rounded-lg p-4 mb-8 grid grid-cols-1 md:grid-cols-4 gap-3"
      >
        <input
          type="text"
          placeholder="Search by title, company, keyword"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-2 md:col-span-2"
        />
        <input
          type="text"
          placeholder="Location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-2"
        />
        <select
          value={jobType}
          onChange={(e) => setJobType(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-2"
        >
          <option value="">All Job Types</option>
          <option>Full-time</option>
          <option>Part-time</option>
          <option>Contract</option>
          <option>Internship</option>
          <option>Remote</option>
        </select>
        <button
          type="submit"
          className="md:col-span-4 bg-brand-600 text-white py-2 rounded-md hover:bg-brand-700"
        >
          Search Jobs
        </button>
      </form>

      {loading && <p className="text-gray-500">Loading jobs...</p>}
      {!loading && jobs.length === 0 && (
        <p className="text-gray-500">No jobs match your search. Try different filters.</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {jobs.map((job) => (
          <JobCard key={job._id} job={job} />
        ))}
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => {
                const params = {};
                if (q) params.q = q;
                if (location) params.location = location;
                if (jobType) params.jobType = jobType;
                fetchJobs(params, p);
              }}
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
