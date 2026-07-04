import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const statusColors = {
  Submitted: "bg-gray-100 text-gray-700",
  "Under Review": "bg-blue-100 text-blue-700",
  Interview: "bg-purple-100 text-purple-700",
  Rejected: "bg-red-100 text-red-700",
  Hired: "bg-green-100 text-green-700",
};

export default function CandidateDashboard() {
  const { user, updateUser } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [profile, setProfile] = useState({
    name: user?.name || "",
    headline: user?.headline || "",
    skills: (user?.skills || []).join(", "),
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");

  useEffect(() => {
    api
      .get("/applications/mine")
      .then((res) => setApplications(res.data.applications))
      .finally(() => setLoading(false));
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg("");
    try {
      const res = await api.put("/auth/me", {
        name: profile.name,
        headline: profile.headline,
        skills: profile.skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });
      updateUser(res.data.user);
      setProfileMsg("Profile updated.");
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold mb-8">My Dashboard</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Applications */}
        <div className="lg:col-span-2">
          <h2 className="font-semibold text-lg mb-4">My Applications</h2>

          {loading && <p className="text-gray-500">Loading...</p>}
          {!loading && applications.length === 0 && (
            <p className="text-gray-500">
              You haven't applied to any jobs yet.{" "}
              <Link to="/jobs" className="text-brand-700 hover:underline">
                Browse jobs
              </Link>
            </p>
          )}

          <div className="space-y-3">
            {applications.map((app) => (
              <div
                key={app._id}
                className="bg-white border border-gray-200 rounded-lg p-4 flex items-center justify-between flex-wrap gap-2"
              >
                <div>
                  <Link to={`/jobs/${app.job?._id}`} className="font-medium hover:text-brand-700">
                    {app.job?.title}
                  </Link>
                  <p className="text-sm text-gray-500">
                    {app.job?.companyName} &middot; {app.job?.location}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Applied {new Date(app.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span className={`text-xs font-medium px-3 py-1 rounded-full ${statusColors[app.status]}`}>
                  {app.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Profile management */}
        <div>
          <h2 className="font-semibold text-lg mb-4">My Profile</h2>
          <form onSubmit={handleProfileSave} className="bg-white border border-gray-200 rounded-lg p-4 space-y-3">
            {profileMsg && <p className="text-green-600 text-sm">{profileMsg}</p>}
            <div>
              <label className="block text-sm font-medium mb-1">Full Name</label>
              <input
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Headline</label>
              <input
                value={profile.headline}
                onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                placeholder="e.g. Frontend Developer"
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Skills (comma-separated)</label>
              <input
                value={profile.skills}
                onChange={(e) => setProfile({ ...profile, skills: e.target.value })}
                placeholder="React, Node.js, MongoDB"
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            {user?.resumeUrl && (
              <p className="text-xs text-gray-500">
                Current resume on file:{" "}
                <a
                  href={`${import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:5000"}${user.resumeUrl}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-brand-700 hover:underline"
                >
                  View
                </a>
              </p>
            )}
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
