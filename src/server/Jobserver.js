import { supabase } from "../lib/supabase";

export async function getJobs() {
  const { data: jobs, error } = await supabase
    .from("jobs")
    .select("*");

  if (error) {
    throw error;
  }
console.log(jobs)
  return jobs;
}
 export  async function fetchJob(id) {
    const { data, error } = await supabase
      .from("jobs")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      throw error;
    } 
    return data;
  }
 export  async function postJob(jobData) {
  const { data, error } = await supabase
  .from('jobs')
  .insert([jobData])
  .select()
    if (error) {
      throw error;
    } 
    return data;
  }

// export async function getApplications() {
//   const {
//     data: { user },
//   } = await supabase.auth.getUser();

//   const { data, error } = await supabase
//     .from("applications")
//     .select(`
//       *,
//       jobs(*)
//     `)
//     .eq("worker_id", user.id);

//   if (error) {
//     throw error;
//   }

//   return data;
// }
export async function getApplications(profileId) {
  console.log("getApplications called with profileId:", profileId);

  // Step 1: fetch the user's applications
  const { data: apps, error: appsErr } = await supabase
    .from("applications")
    .select("*")
    .eq("user_id", profileId);

  if (appsErr) {
    console.error("Error in getApplications (applications):", appsErr);
    throw appsErr;
  }

  if (!apps || apps.length === 0) {
    console.log("No applications found for user:", profileId);
    return [];
  }

  // Step 2: fetch the related jobs separately
  const jobIds = [...new Set(apps.map((a) => a.job_id).filter(Boolean))];
  const { data: jobs, error: jobsErr } = await supabase
    .from("jobs")
    .select("*")
    .in("id", jobIds);

  if (jobsErr) {
    console.error("Error fetching jobs for applications:", jobsErr);
    // Return apps without job data rather than failing entirely
    return apps.map((a) => ({ ...a, jobs: null }));
  }

  // Step 3: merge jobs into applications
  const jobMap = Object.fromEntries((jobs || []).map((j) => [j.id, j]));
  const merged = apps.map((a) => ({ ...a, jobs: jobMap[a.job_id] || null }));

  console.log("getApplications merged result:", merged);
  return merged;
}

// --- SAVED JOBS FUNCTIONS ---

// Toggle Save/Unsave
export async function toggleSaveJob(userId, jobId) {
  // Check if it already exists
  const { data: existing, error: checkError } = await supabase
    .from("saved_jobs")
    .select("id")
    .eq("user_id", userId)
    .eq("job_id", jobId)
    .maybeSingle();

  if (checkError) throw checkError;

  if (existing) {
    // Unsave (delete)
    const { error: deleteError } = await supabase
      .from("saved_jobs")
      .delete()
      .eq("id", existing.id);
    if (deleteError) throw deleteError;
    return { status: "unsaved" };
  } else {
    // Save (insert)
    const { error: insertError } = await supabase
      .from("saved_jobs")
      .insert([{ user_id: userId, job_id: jobId }]);
    if (insertError) throw insertError;
    return { status: "saved" };
  }
}

// Get array of saved job IDs for a user
export async function getSavedJobIds(userId) {
  if (!userId) return [];
  const { data, error } = await supabase
    .from("saved_jobs")
    .select("job_id")
    .eq("user_id", userId);

  if (error) throw error;
  return data.map((item) => item.job_id);
}

// Get full job details for saved jobs
export async function getSavedJobs(userId) {
  if (!userId) return [];
  
  // 1. Fetch saved job records
  const { data: saved, error: savedErr } = await supabase
    .from("saved_jobs")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (savedErr) throw savedErr;
  if (!saved || saved.length === 0) return [];

  // 2. Fetch the actual job details
  const jobIds = saved.map((s) => s.job_id);
  const { data: jobs, error: jobsErr } = await supabase
    .from("jobs")
    .select("*")
    .in("id", jobIds);

  if (jobsErr) throw jobsErr;

  // 3. Return jobs in the order they were saved
  const jobMap = Object.fromEntries(jobs.map((j) => [j.id, j]));
  const result = saved.map((s) => jobMap[s.job_id]).filter(Boolean);
  
  return result;
}

// -----------------------------
// Ratings helpers
// -----------------------------

export async function createRating({ job_id, worker_id, hirer_id, rating, review }) {
  // Prevent duplicate rating by same hirer for the same job
  const { data: existing, error: existErr } = await supabase
    .from("ratings")
    .select("*")
    .eq("job_id", job_id)
    .eq("hirer_id", hirer_id)
    .maybeSingle();
  if (existErr) throw existErr;
  if (existing) return existing;
  // Validate the job is completed/closed and the worker was selected for the job
  const { data: job, error: jobErr } = await supabase.from("jobs").select("id, status, user_id").eq("id", job_id).maybeSingle();
  if (jobErr) throw jobErr;
  if (!job) throw new Error("Job not found");
  // Only the job owner (hirer) can rate
  if (job.user_id !== hirer_id) throw new Error("Only the hirer can rate this job.");
  // Expect job.status to be 'closed' (completed)
  if (job.status !== "closed") throw new Error("Job must be closed/completed before rating.");

  // Verify the application exists and was selected for this worker
  const { data: app, error: appErr } = await supabase
    .from("applications")
    .select("*")
    .eq("job_id", job_id)
    .eq("user_id", worker_id)
    .maybeSingle();
  if (appErr) throw appErr;
  if (!app || app.status !== "selected") throw new Error("Worker must have been selected for this job before rating.");

  const payload = { job_id, worker_id, hirer_id, rating, review };
  const { data, error } = await supabase.from("ratings").insert([payload]).select();
  if (error) throw error;

  const created = data?.[0] || null;

  // Recalculate average and count for the worker and store on profiles table for quick reads
  try {
    const { data: agg, error: aggErr } = await supabase
      .from("ratings")
      .select("rating")
      .eq("worker_id", worker_id);
    if (!aggErr) {
      const ratings = (agg || []).map((r) => Number(r.rating) || 0);
      const count = ratings.length;
      const avg = count ? Number((ratings.reduce((s, v) => s + v, 0) / count).toFixed(2)) : null;
      // update profiles table
      const updatePayload = {};
      if (avg !== null) updatePayload.rating = avg;
      updatePayload.reviews_count = count;
      await supabase.from("profiles").update(updatePayload).eq("id", worker_id);
    }
  } catch (err) {
    console.error("Failed to update profile aggregates after rating:", err);
  }

  return created;
}

export async function getRatingsForWorker(workerId) {
  if (!workerId) return [];
  const { data, error } = await supabase
    .from("ratings")
    .select("id, job_id, hirer_id, rating, review, created_at")
    .eq("worker_id", workerId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function getRatingsSummaryForWorkers(workerIds = []) {
  if (!workerIds || workerIds.length === 0) return {};
  const { data, error } = await supabase
    .from("ratings")
    .select("worker_id, rating")
    .in("worker_id", workerIds);
  if (error) throw error;

  // compute avg and count per worker
  const map = {};
  (data || []).forEach((r) => {
    const id = r.worker_id;
    if (!map[id]) map[id] = { sum: 0, count: 0 };
    map[id].sum += Number(r.rating) || 0;
    map[id].count += 1;
  });

  const out = {};
  Object.entries(map).forEach(([id, v]) => {
    out[id] = { avg: v.count ? Number((v.sum / v.count).toFixed(2)) : 0, count: v.count };
  });
  return out;
}

export async function getRatingByJobAndHirer(jobId, hirerId) {
  const { data, error } = await supabase
    .from("ratings")
    .select("*")
    .eq("job_id", jobId)
    .eq("hirer_id", hirerId)
    .maybeSingle();
  if (error) throw error;
  return data || null;
}
