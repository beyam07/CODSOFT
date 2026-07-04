import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function EmployerDashboard() {
  const { user, updateUser } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedJob, setExpandedJob] = useState(null);
  const [applications, setApplications] = useState([]);

  const [profile, setProfile] = useState({
    name: user?.name || "",
    companyName: user?.companyName || "",
    companyWebsite: user?.companyWebsite || "",
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");

  const loadJobs = () => {
    setLoading(true);
    api
      .get("/jobs/mine")
      .then((res) => setJobs(res.data.jobs))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleDelete = async (jobId) => {
    if (!confirm("Delete this job posting? This cannot be undone.")) return;
    await api.delete(`/jobs/${jobId}`);
    loadJobs();
  };

  const toggleApplications = async (jobId) => {
    if (expandedJob === jobId) {
      setExpandedJob(null);
      return;
    }
    const res = await api.get(`/jobs/${jobId}/applications`);
    setApplications(res.data.applications);
    setExpandedJob(jobId);
  };

  const updateStatus = async (applicationId, status) => {
    await api.put(`/applications/${applicationId}/status`, { status });
    const res = await api.get(`/jobs/${expandedJob}/applications`);
    setApplications(res.data.applications);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg("");
    try {
      const res = await api.put("/auth/me", profile);
      updateUser(res.data.user);
      setProfileMsg("Profile updated.");
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold">Employer Dashboard</h1>
        <Link to="/employer/post-job" className="bg-brand-600 text-white px-5 py-2.5 rounded-md hover:bg-brand-700">
          + Post a New Job
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Job postings list */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-semibold text-lg">Your Job Postings</h2>

          {loading && <p className="text-gray-500">Loading...</p>}
          {!loading && jobs.length === 0 && (
            <p className="text-gray-500">You haven't posted any jobs yet.</p>
          )}

          {jobs.map((job) => (
            <div key={job._id} className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <h3 className="font-semibold">{job.title}</h3>
                  <p className="text-sm text-gray-500">
                    {job.location} &middot; {job.jobType} &middot;{" "}
                    {job.isActive ? "Active" : "Closed"}
                  </p>
                </div>
                <div className="flex gap-2 text-sm">
                  <button
                    onClick={() => toggleApplications(job._id)}
                    className="border border-gray-300 px-3 py-1.5 rounded-md hover:border-brand-600"
                  >
                    {expandedJob === job._id ? "Hide" : "View"} Applicants
                  </button>
                  <Link
                    to={`/employer/edit-job/${job._id}`}
                    className="border border-gray-300 px-3 py-1.5 rounded-md hover:border-brand-600"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(job._id)}
                    className="border border-gray-300 text-red-600 px-3 py-1.5 rounded-md hover:border-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {expandedJob === job._id && (
                <div className="mt-4 border-t border-gray-100 pt-4 space-y-3">
                  {applications.length === 0 && (
                    <p className="text-sm text-gray-500">No applicants yet.</p>
                  )}
                  {applications.map((app) => (
                    <div
                      key={app._id}
                      className="flex items-center justify-between flex-wrap gap-2 bg-gray-50 rounded-md p-3"
                    >
                      <div>
                        <p className="font-medium">{app.candidate?.name}</p>
                        <p className="text-sm text-gray-500">{app.candidate?.email}</p>
                        <a
                          href={`${import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:5000"}${app.resumeUrl}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm text-brand-700 hover:underline"
                        >
                          View Resume
                        </a>
                      </div>
                      <select
                        value={app.status}
                        onChange={(e) => updateStatus(app._id, e.target.value)}
                        className="border border-gray-300 rounded-md px-2 py-1 text-sm"
                      >
                        <option>Submitted</option>
                        <option>Under Review</option>
                        <option>Interview</option>
                        <option>Rejected</option>
                        <option>Hired</option>
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Account management */}
        <div>
          <h2 className="font-semibold text-lg mb-4">Company Profile</h2>
          <form onSubmit={handleProfileSave} className="bg-white border border-gray-200 rounded-lg p-4 space-y-3">
            {profileMsg && <p className="text-green-600 text-sm">{profileMsg}</p>}
            <div>
              <label className="block text-sm font-medium mb-1">Your Name</label>
              <input
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Company Name</label>
              <input
                value={profile.companyName}
                onChange={(e) => setProfile({ ...profile, companyName: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Company Website</label>
              <input
                value={profile.companyWebsite}
                onChange={(e) => setProfile({ ...profile, companyWebsite: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="w-full bg-brand-600 text-white py-2 rounded-md hover:bg-brand-700 disabled:opacity-50"
            >
              {savingProfile ? "Saving..." : "Save Profile"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
