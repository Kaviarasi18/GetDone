import { usePostJob } from "../context/PostJobContext";

export default function Step2({ goNext }) {
  const { job, setJob, errors, touchedSteps } = usePostJob();
  const isTouched = touchedSteps[2];

  return (
    <section className="max-w-3xl mx-auto p-8 md:p-10 bg-white rounded-2xl border border-gray-100 shadow-md shadow-slate-100/80 hover:shadow-lg hover:shadow-slate-200/60 transition-all duration-300">

      <div className="mb-8">
        <span className="text-xs font-bold tracking-wider text-blue-600 uppercase">
          Step 2
        </span>
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mt-1">
          Required Workers
        </h2>
        <p className="text-gray-500 text-sm mt-1.5 leading-relaxed">
          Specify the skill set and timeline requirements for the crew.
        </p>
      </div>

      <div className="space-y-6">
        <div>
          <label htmlFor="skill-type" className="block text-sm font-semibold text-gray-700 mb-2">
            Skill Type <span className="text-red-500">*</span>
          </label>
          <input
            id="skill-type"
            className={`w-full border px-4 py-3 rounded-xl focus:ring-4 focus:outline-none transition-all duration-200 text-gray-900 bg-gray-50/20 placeholder-gray-400 font-medium
              ${errors.skill && isTouched
                ? "border-red-500 focus:ring-red-500/10 focus:border-red-600"
                : "border-gray-200 focus:ring-blue-500/10 focus:border-blue-600"
              }`}
            placeholder="e.g. Food prep, heavy lifting, cleaning license"
            value={job.skill}
            onChange={(e) => setJob({ ...job, skill: e.target.value })}
          />
          {errors.skill && isTouched && (
            <p className="mt-1.5 text-xs text-red-500 font-semibold animate-fadeIn flex items-center gap-1">
              <svg className="w-3.5 h-3.5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errors.skill}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Number of Workers <span className="text-red-500">*</span>
          </label>
          <div className={`flex items-center gap-4 bg-gray-50/30 border p-2 rounded-xl max-w-[160px] justify-between
            ${errors.workers && isTouched ? "border-red-500" : "border-gray-200"}`}>
            <button
              onClick={() =>
                setJob({ ...job, workers: Math.max(0, job.workers - 1) })
              }
              className="w-9 h-9 flex items-center justify-center bg-white border border-gray-150 rounded-lg font-bold text-gray-600 hover:bg-gray-50 hover:text-black transition-all cursor-pointer shadow-sm active:scale-95 animate-none"
            >
              －
            </button>

            <span className="font-bold text-gray-950 text-base">{job.workers}</span>

            <button
              onClick={() =>
                setJob({ ...job, workers: job.workers + 1 })
              }
              className="w-9 h-9 flex items-center justify-center bg-white border border-gray-150 rounded-lg font-bold text-gray-600 hover:bg-gray-50 hover:text-black transition-all cursor-pointer shadow-sm active:scale-95 animate-none"
            >
              ＋
            </button>
          </div>
          {errors.workers && isTouched && (
            <p className="mt-1.5 text-xs text-red-500 font-semibold animate-fadeIn flex items-center gap-1">
              <svg className="w-3.5 h-3.5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errors.workers}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="job-urgency" className="block text-sm font-semibold text-gray-700 mb-2">
            Urgency Level <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <select
              id="job-urgency"
              className={`w-full border px-4 py-3 rounded-xl focus:ring-4 focus:outline-none transition-all duration-200 text-gray-900 bg-gray-50/20 appearance-none cursor-pointer font-medium
                ${errors.urgency && isTouched
                  ? "border-red-500 focus:ring-red-500/10 focus:border-red-600"
                  : "border-gray-200 focus:ring-blue-500/10 focus:border-blue-600"
                }`}
              value={job.urgency}
              onChange={(e) => setJob({ ...job, urgency: e.target.value })}
            >
              <option value="Normal">Normal (Start within 1-2 weeks)</option>
              <option value="Urgent">Urgent (Start within 48 hours)</option>
              <option value="Very Urgent">Very Urgent (Immediate start)</option>
            </select>
            <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-gray-500">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
          {errors.urgency && isTouched && (
            <p className="mt-1.5 text-xs text-red-500 font-semibold animate-fadeIn flex items-center gap-1">
              <svg className="w-3.5 h-3.5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errors.urgency}
            </p>
          )}
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
        <button
          onClick={goNext}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl shadow-md shadow-blue-500/10 hover:shadow-lg hover:shadow-blue-500/20 active:scale-98 transition-all duration-200 flex items-center gap-2 cursor-pointer"
        >
          Next Step
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

    </section>
  );
}