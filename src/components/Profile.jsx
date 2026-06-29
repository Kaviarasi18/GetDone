import React, { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/Usercontext";
import { toast } from "react-hot-toast";
import {
  UserCircleIcon,
  PencilSquareIcon,
  CheckBadgeIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import { getRatingsForWorker, getRatingsSummaryForWorkers } from "../server/Jobserver";

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [ratingsSummary, setRatingsSummary] = useState(null);
  const [recentReviews, setRecentReviews] = useState([]);
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    profession: "",
    experience: "",
    address: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const fetchProfile = async () => {
    if (!user?.id) return;
    setLoading(true);

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (error) {
      console.error("Profile fetch error:", error);
      toast.error("Unable to load your profile.");
      setLoading(false);
      return;
    }

    setProfile(data);
    // fetch aggregated rating summary and recent reviews for this worker (if ratings table exists)
    try {
      const summary = await getRatingsSummaryForWorkers([data.id]);
      setRatingsSummary(summary[data.id] || null);
    } catch (err) {
      // ignore if server helper or table not present yet
    }

    try {
      const reviews = await getRatingsForWorker(data.id);
      setRecentReviews(reviews || []);
    } catch (err) {
      // ignore if helper/table not present
    }
    setForm({
      full_name: data.full_name || "",
      phone: data.phone || "",
      profession: data.profession || "",
      experience: data.experience || "",
      address: data.address || "",
    });
    setLoading(false);
  };

  useEffect(() => {
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const updateField = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!form.full_name.trim()) next.full_name = "Full Name is required.";
    if (!/^[0-9]{10}$/.test(form.phone)) next.phone = "Phone Number must be 10 digits.";
    if (!form.profession.trim()) next.profession = "Profession is required.";
    if (!form.experience.trim()) next.experience = "Experience is required.";
    if (!form.address.trim()) next.address = "Address is required.";
    return next;
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!user?.id) return;

    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);

    const payload = {
      full_name: form.full_name.trim(),
      phone: form.phone.trim(),
      profession: form.profession.trim(),
      experience: form.experience.trim(),
      address: form.address.trim(),
    };

    const { error } = await supabase
      .from("profiles")
      .update(payload)
      .eq("id", user.id);

    if (error) {
      console.error("Profile update error:", error);
      toast.error("Unable to save profile changes.");
      setSaving(false);
      return;
    }

    toast.success("Profile updated successfully.");
    await fetchProfile();
    setIsEditing(false);
    setSaving(false);
  };

  const handleCancel = () => {
    if (profile) {
      setForm({
        full_name: profile.full_name || "",
        phone: profile.phone || "",
        profession: profile.profession || "",
        experience: profile.experience || "",
        address: profile.address || "",
      });
    }
    setErrors({});
    setIsEditing(false);
  };


  if (loading) {
    return (
      <div className="flex-1 bg-slate-50 p-6 min-h-screen">
        <div className="max-w-4xl mx-auto animate-pulse space-y-4">
          <div className="h-10 rounded-2xl bg-slate-200" />
          <div className="h-80 rounded-3xl bg-slate-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-slate-50 p-6 min-h-screen">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-blue-500/10 text-blue-600 shadow-sm">
                <UserCircleIcon className="h-10 w-10" />
              </div>
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">
                  Worker Profile
                </p>
                <div className="flex items-center gap-3">
                  <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
                    {profile?.full_name || "Your profile"}
                  </h1>
                  {ratingsSummary ? (
                    <div className="text-sm text-slate-500 px-3 py-1 rounded-full bg-slate-50 border border-slate-100">
                      <strong className="text-slate-800">{ratingsSummary.avg}</strong>
                      <span className="ml-2 text-[11px]">⭐ · {ratingsSummary.count} reviews</span>
                    </div>
                  ) : null}
                </div>
                <p className="mt-1 text-sm text-slate-500">Manage your professional details anytime.</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {!isEditing ? (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                >
                  <PencilSquareIcon className="h-5 w-5" />
                  Edit Profile
                </button>
              ) : (
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <XCircleIcon className="h-5 w-5 text-slate-500" />
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <CheckBadgeIcon className="h-5 w-5" />
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Email</p>
              <p className="mt-3 text-base font-semibold text-slate-900">{profile?.email || "Not provided"}</p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm p-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-6">
              <FieldRow
                label="Full Name"
                value={profile?.full_name || "Not provided"}
                name="full_name"
                editing={isEditing}
                fieldValue={form.full_name}
                onChange={updateField("full_name")}
                error={errors.full_name}
              />
              <FieldRow
                label="Phone Number"
                value={profile?.phone || "Not provided"}
                name="phone"
                editing={isEditing}
                fieldValue={form.phone}
                onChange={updateField("phone")}
                error={errors.phone}
              />
              <FieldRow
                label="Profession"
                value={profile?.profession || "Not provided"}
                name="profession"
                editing={isEditing}
                fieldValue={form.profession}
                onChange={updateField("profession")}
                error={errors.profession}
              />
            </div>
            <div className="space-y-6">
              <FieldRow
                label="Experience"
                value={profile?.experience || "Not provided"}
                name="experience"
                editing={isEditing}
                fieldValue={form.experience}
                onChange={updateField("experience")}
                error={errors.experience}
                textarea
              />
              <FieldRow
                label="Address"
                value={profile?.address || "Not provided"}
                name="address"
                editing={isEditing}
                fieldValue={form.address}
                onChange={updateField("address")}
                error={errors.address}
                textarea
              />
            </div>
          </div>
        </div>
        {/* Recent Reviews */}
        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Recent Reviews</h2>
          {recentReviews.length === 0 ? (
            <div className="text-sm text-slate-500">No reviews yet.</div>
          ) : (
            <div className="space-y-3">
              {recentReviews.slice(0, 6).map((r) => (
                <div key={r.id} className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-semibold text-slate-800">{r.rating} ⭐</div>
                    <div className="text-xs text-slate-400">{new Date(r.created_at).toLocaleDateString()}</div>
                  </div>
                  {r.review && <p className="mt-2 text-sm text-slate-700">{r.review}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FieldRow({
  label,
  value,
  editing,
  fieldValue,
  onChange,
  error,
  textarea,
}) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
      <p className="text-sm uppercase tracking-[0.24em] text-slate-400">{label}</p>
      {editing ? (
        <div className="mt-3">
          {textarea ? (
            <textarea
              value={fieldValue}
              onChange={onChange}
              rows={4}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
            />
          ) : (
            <input
              value={fieldValue}
              onChange={onChange}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
            />
          )}
          {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
        </div>
      ) : (
        <p className="mt-3 text-base font-semibold text-slate-900">{value}</p>
      )}
    </div>
  );
}
