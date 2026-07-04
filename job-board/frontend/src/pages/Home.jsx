import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import JobCard from "../components/JobCard";

export default function Home() {
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get("/jobs", { params: { featured: true, limit: 6 } })
      .then((res) => setFeaturedJobs(res.data.jobs))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/jobs${search ? `?q=${encodeURIComponent(search)}` : ""}`);
  };

  return (
    <div>
      {/* Hero / Welcome section */}
      <section className="bg-brand-600 text-white">
        <div className="max-w-6xl mx-auto px-4 py-16 text-center">
          <h1 className="text-3xl md:text-4xl font-bold">Find your next job, faster</h1>
          <p className="mt-3 text-brand-100 max-w-xl mx-auto">
            Search thousands of job openings from companies that are hiring right now.
          </p>

          <form onSubmit={handleSearch} className="mt-8 max-w-xl mx-auto flex gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Job title, company, or keyword"
              className="flex-1 rounded-md px-4 py-3 text-gray-800 focus:outline-none"
            />
            <button
              type="submit"
              className="bg-white text-brand-700 font-medium px-6 py-3 rounded-md hover:bg-brand-50"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Featured jobs */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold">Featured Jobs</h2>
          <a href="/jobs" className="text-brand-700 text-sm hover:underline">
            View all jobs &rarr;
          </a>
        </div>

        {loading && <p className="text-gray-500">Loading jobs...</p>}

        {!loading && featuredJobs.length === 0 && (
          <p className="text-gray-500">No featured jobs right now. Check back soon!</p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {featuredJobs.map((job) => (
            <JobCard key={job._id} job={job} />
          ))}
        </div>
      </section>
    </div>
  );
}
