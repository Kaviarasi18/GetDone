import { usePostJob } from "../context/PostJobContext";

export default function Step3({ goNext }) {
  const { job, setJob, errors, touchedSteps } = usePostJob();
  const isTouched = touchedSteps[3];

  return (
    <section className="max-w-3xl mx-auto p-8 md:p-10 bg-white rounded-2xl border border-gray-100 shadow-md shadow-slate-100/80 hover:shadow-lg hover:shadow-slate-200/60 transition-all duration-300">

      <div className="mb-8">
        <span className="text-xs font-bold tracking-wider text-blue-600 uppercase">
          Step 3
        </span>
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mt-1">
          Location & Schedule
        </h2>
        <p className="text-gray-500 text-sm mt-1.5 leading-relaxed">
          Tell us when and where the job will take place so workers can plan.
        </p>
      </div>

      <div className="space-y-6">
        {/* Street Address / Landmark */}
        <div>
          <label htmlFor="job-street" className="block text-sm font-semibold text-gray-700 mb-2">
            Street Address / Door No. / Landmark <span className="text-red-500">*</span>
          </label>
          <input
            id="job-street"
            className={`w-full border px-4 py-3 rounded-xl focus:ring-4 focus:outline-none transition-all duration-200 text-gray-900 bg-gray-50/20 placeholder-gray-400 font-medium
              ${errors.streetAddress && isTouched
                ? "border-red-500 focus:ring-red-500/10 focus:border-red-600"
                : "border-gray-200 focus:ring-blue-500/10 focus:border-blue-600"
              }`}
            placeholder="e.g. No. 12, Gandhi Road, Near Central Bus Stand"
            value={job.streetAddress}
            onChange={(e) => setJob({ ...job, streetAddress: e.target.value })}
          />
          {errors.streetAddress && isTouched && (
            <p className="mt-1.5 text-xs text-red-500 font-semibold animate-fadeIn flex items-center gap-1">
              <svg className="w-3.5 h-3.5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errors.streetAddress}
            </p>
          )}
        </div>

        {/* Area / Locality */}
        <div>
          <label htmlFor="job-area" className="block text-sm font-semibold text-gray-700 mb-2">
            Area / Locality <span className="text-red-500">*</span>
          </label>
          <input
            id="job-area"
            className={`w-full border px-4 py-3 rounded-xl focus:ring-4 focus:outline-none transition-all duration-200 text-gray-900 bg-gray-50/20 placeholder-gray-400 font-medium
              ${errors.area && isTouched
                ? "border-red-500 focus:ring-red-500/10 focus:border-red-600"
                : "border-gray-200 focus:ring-blue-500/10 focus:border-blue-600"
              }`}
            placeholder="e.g. T. Nagar"
            value={job.area}
            onChange={(e) => setJob({ ...job, area: e.target.value })}
          />
          {errors.area && isTouched && (
            <p className="mt-1.5 text-xs text-red-500 font-semibold animate-fadeIn flex items-center gap-1">
              <svg className="w-3.5 h-3.5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errors.area}
            </p>
          )}
        </div>

        {/* City & Pincode Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="job-city" className="block text-sm font-semibold text-gray-700 mb-2">
              City <span className="text-red-500">*</span>
            </label>
            <input
              id="job-city"
              className={`w-full border px-4 py-3 rounded-xl focus:ring-4 focus:outline-none transition-all duration-200 text-gray-900 bg-gray-50/20 placeholder-gray-400 font-medium
                ${errors.city && isTouched
                  ? "border-red-500 focus:ring-red-500/10 focus:border-red-600"
                  : "border-gray-200 focus:ring-blue-500/10 focus:border-blue-600"
                }`}
              placeholder="e.g. Chennai"
              value={job.city}
              onChange={(e) => setJob({ ...job, city: e.target.value })}
            />
            {errors.city && isTouched && (
              <p className="mt-1.5 text-xs text-red-500 font-semibold animate-fadeIn flex items-center gap-1">
                <svg className="w-3.5 h-3.5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {errors.city}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="job-pincode" className="block text-sm font-semibold text-gray-700 mb-2">
              Pincode <span className="text-red-500">*</span>
            </label>
            <input
              id="job-pincode"
              type="text"
              maxLength="6"
              className={`w-full border px-4 py-3 rounded-xl focus:ring-4 focus:outline-none transition-all duration-200 text-gray-900 bg-gray-50/20 placeholder-gray-400 font-medium
                ${errors.pincode && isTouched
                  ? "border-red-500 focus:ring-red-500/10 focus:border-red-600"
                  : "border-gray-200 focus:ring-blue-500/10 focus:border-blue-600"
                }`}
              placeholder="e.g. 600017"
              value={job.pincode}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "");
                setJob({ ...job, pincode: val });
              }}
            />
            {errors.pincode && isTouched && (
              <p className="mt-1.5 text-xs text-red-500 font-semibold animate-fadeIn flex items-center gap-1">
                <svg className="w-3.5 h-3.5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {errors.pincode}
              </p>
            )}
          </div>
        </div>

        <p className="text-xs text-gray-400 leading-normal -mt-3">
          Please enter a specific address so workers can navigate to the job site accurately on the map.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
  <div>
    <label
      htmlFor="job-date"
      className="block text-sm font-semibold text-gray-700 mb-2"
    >
      Start Date <span className="text-red-500">*</span>
    </label>

    <input
      id="job-date"
      type="date"
      className={`w-full border px-4 py-3 rounded-xl focus:ring-4 focus:outline-none transition-all duration-200 text-gray-900 bg-gray-50/20 cursor-pointer font-medium
      ${
        errors.date && isTouched
          ? "border-red-500 focus:ring-red-500/10 focus:border-red-600"
          : "border-gray-200 focus:ring-blue-500/10 focus:border-blue-600"
      }`}
      value={job.date}
      onChange={(e) => setJob({ ...job, date: e.target.value })}
    />

    {errors.date && isTouched && (
      <p className="mt-1.5 text-xs text-red-500 font-semibold">
        {errors.date}
      </p>
    )}
  </div>

  <div>
    <label
      htmlFor="job-end-date"
      className="block text-sm font-semibold text-gray-700 mb-2"
    >
      End Date <span className="text-red-500">*</span>
    </label>

    <input
      id="job-end-date"
      type="date"
      className={`w-full border px-4 py-3 rounded-xl focus:ring-4 focus:outline-none transition-all duration-200 text-gray-900 bg-gray-50/20 cursor-pointer font-medium
      ${
        errors.endDate && isTouched
          ? "border-red-500 focus:ring-red-500/10 focus:border-red-600"
          : "border-gray-200 focus:ring-blue-500/10 focus:border-blue-600"
      }`}
      value={job.endDate || ""}
      onChange={(e) =>
        setJob({ ...job, endDate: e.target.value })
      }
    />
    {errors.endDate && isTouched && (
      <p className="mt-1.5 text-xs text-red-500 font-semibold animate-fadeIn flex items-center gap-1">
        <svg className="w-3.5 h-3.5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
        {errors.endDate}
      </p>
    )}
  </div>
</div>

<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
  <div>
    <label
      htmlFor="start-time"
      className="block text-sm font-semibold text-gray-700 mb-2"
    >
      Start Time <span className="text-red-500">*</span>
    </label>

    <input
      id="start-time"
      type="time"
      className={`w-full border px-4 py-3 rounded-xl focus:ring-4 focus:outline-none transition-all duration-200 text-gray-900 bg-gray-50/20 cursor-pointer font-medium
      ${
        errors.startTime && isTouched
          ? "border-red-500 focus:ring-red-500/10 focus:border-red-600"
          : "border-gray-200 focus:ring-blue-500/10 focus:border-blue-600"
      }`}
      value={job.startTime || ""}
      onChange={(e) =>
        setJob({ ...job, startTime: e.target.value })
      }
    />
    {errors.startTime && isTouched && (
      <p className="mt-1.5 text-xs text-red-500 font-semibold animate-fadeIn flex items-center gap-1">
        <svg className="w-3.5 h-3.5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
        {errors.startTime}
      </p>
    )}
  </div>

  <div>
    <label
      htmlFor="end-time"
      className="block text-sm font-semibold text-gray-700 mb-2"
    >
      End Time <span className="text-red-500">*</span>
    </label>

    <input
      id="end-time"
      type="time"
      className={`w-full border px-4 py-3 rounded-xl focus:ring-4 focus:outline-none transition-all duration-200 text-gray-900 bg-gray-50/20 cursor-pointer font-medium
      ${
        errors.endTime && isTouched
          ? "border-red-500 focus:ring-red-500/10 focus:border-red-600"
          : "border-gray-200 focus:ring-blue-500/10 focus:border-blue-600"
      }`}
      value={job.endTime || ""}
      onChange={(e) =>
        setJob({ ...job, endTime: e.target.value })
      }
    />
    {errors.endTime && isTouched && (
      <p className="mt-1.5 text-xs text-red-500 font-semibold animate-fadeIn flex items-center gap-1">
        <svg className="w-3.5 h-3.5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
        {errors.endTime}
      </p>
    )}
  </div>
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