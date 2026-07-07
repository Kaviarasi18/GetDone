import { useState, useRef, useEffect } from "react";
import { usePostJob } from "../context/PostJobContext";

export default function Step1({ goNext }) {
  const { job, setJob, errors, touchedSteps } = usePostJob();
  const isTouched = touchedSteps[1];
  const [showDropdown, setShowDropdown] = useState(false);
  const [categories, setCategories] = useState([
    "Catering", "Plumbing", "Electrician", "Cleaning", "Delivery"
  ]);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  const filteredCategories = job.category
    ? categories.filter((cat) =>
        cat.toLowerCase().includes(job.category.toLowerCase())
      )
    : categories;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleCategoryChange = (e) => {
    setJob({ ...job, category: e.target.value });
    setShowDropdown(true);
  };

  const handleSelectCategory = (cat) => {
    setJob({ ...job, category: cat });
    setShowDropdown(false);
    inputRef.current?.focus();
  };

  const handleAddCategory = () => {
    const customCat = job.category.trim();
    if (customCat && !categories.some((c) => c.toLowerCase() === customCat.toLowerCase())) {
      setCategories((prev) => [...prev, customCat]);
    }
    setShowDropdown(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddCategory();
    }
  };

  const isNewCategory = job.category.trim() &&
    !categories.some((c) => c.toLowerCase() === job.category.trim().toLowerCase());

  return (
    <section className="max-w-3xl mx-auto p-8 md:p-10 bg-white rounded-2xl border border-gray-100 shadow-md shadow-slate-100/80 hover:shadow-lg hover:shadow-slate-200/60 transition-all duration-300">

      <div className="mb-8">
        <span className="text-xs font-bold tracking-wider text-blue-600 uppercase">
          Step 1
        </span>
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mt-1">
          Job Details
        </h2>
        <p className="text-gray-500 text-sm mt-1.5 leading-relaxed">
          Provide a clear title and description to help qualified workers find your listing.
        </p>
      </div>

      <div className="space-y-6">
        <div>
          <label htmlFor="job-title" className="block text-sm font-semibold text-gray-700 mb-2">
            Job Title <span className="text-red-500">*</span>
          </label>
          <input
            id="job-title"
            className={`w-full border px-4 py-3 rounded-xl focus:ring-4 focus:outline-none transition-all duration-200 text-gray-900 bg-gray-50/20 placeholder-gray-400 font-medium
              ${errors.title && isTouched
                ? "border-red-500 focus:ring-red-500/10 focus:border-red-600"
                : "border-gray-200 focus:ring-blue-500/10 focus:border-blue-600"
              }`}
            placeholder="e.g. Need catering helper for weekend wedding"
            value={job.title}
            onChange={(e) => setJob({ ...job, title: e.target.value })}
          />
          {errors.title && isTouched && (
            <p className="mt-1.5 text-xs text-red-500 font-semibold animate-fadeIn flex items-center gap-1">
              <svg className="w-3.5 h-3.5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errors.title}
            </p>
          )}
        </div>
        <div>
  <label
    htmlFor="company-name"
    className="block text-sm font-semibold text-gray-700 mb-2"
  >
    Company Name <span className="text-gray-400">(Optional)</span>
  </label>

  <input
    id="company-name"
    className="w-full border border-gray-200 px-4 py-3 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 focus:outline-none transition-all duration-200 text-gray-900 bg-gray-50/20 placeholder-gray-400 font-medium"
    placeholder="e.g. Star Events Pvt Ltd"
    value={job.company || ""}
    onChange={(e) =>
      setJob({ ...job, company: e.target.value })
    }
  />
</div>
        <div>
          <label htmlFor="job-description" className="block text-sm font-semibold text-gray-700 mb-2">
            Job Description <span className="text-red-500">*</span>
          </label>
          <textarea
            id="job-description"
            rows={4}
            className={`w-full border px-4 py-3 rounded-xl focus:ring-4 focus:outline-none transition-all duration-200 text-gray-900 bg-gray-50/20 placeholder-gray-400 resize-none font-medium
              ${errors.description && isTouched
                ? "border-red-500 focus:ring-red-500/10 focus:border-red-600"
                : "border-gray-200 focus:ring-blue-500/10 focus:border-blue-600"
              }`}
            placeholder="Describe the duties, requirements, and expectations for the job (minimum 20 characters)..."
            value={job.description}
            onChange={(e) => setJob({ ...job, description: e.target.value })}
          />
          {errors.description && isTouched && (
            <p className="mt-1.5 text-xs text-red-500 font-semibold animate-fadeIn flex items-center gap-1">
              <svg className="w-3.5 h-3.5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errors.description}
            </p>
          )}
        </div>
        <div>
  <label
    htmlFor="job-responsibilities"
    className="block text-sm font-semibold text-gray-700 mb-2"
  >
    Key Responsibilities
    <span className="text-gray-400"> (Optional)</span>
  </label>

  <textarea
    id="job-responsibilities"
    rows={4}
    className="w-full border border-gray-200 px-4 py-3 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 focus:outline-none transition-all duration-200 text-gray-900 bg-gray-50/20 placeholder-gray-400 resize-none font-medium"
    placeholder={`Example:
• Assist with event setup
• Clean work area`}
    value={job.responsibilities || ""}
    onChange={(e) =>
      setJob({
        ...job,
        responsibilities: e.target.value,
      })
    }
  />
</div>

<div>
  <label
    htmlFor="job-requirements"
    className="block text-sm font-semibold text-gray-700 mb-2"
  >
    Requirements & Qualifications
    <span className="text-gray-400"> (Optional)</span>
  </label>

  <textarea
    id="job-requirements"
    rows={4}
    className="w-full border border-gray-200 px-4 py-3 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 focus:outline-none transition-all duration-200 text-gray-900 bg-gray-50/20 placeholder-gray-400 resize-none font-medium"
    placeholder={`Example:
• Prior catering experience preferred
• Good communication skills
`}
    value={job.requirements || ""}
    onChange={(e) =>
      setJob({
        ...job,
        requirements: e.target.value,
      })
    }
  />
</div>

        <div>
          <label htmlFor="job-category" className="block text-sm font-semibold text-gray-700 mb-2">
            Category <span className="text-red-500">*</span>
          </label>
          <div ref={dropdownRef} className="relative">
            <input
              id="job-category"
              className={`w-full border px-4 py-3 rounded-xl focus:ring-4 focus:outline-none transition-all duration-200 text-gray-900 bg-gray-50/20 placeholder-gray-400 font-medium cursor-pointer
                ${errors.category && isTouched
                  ? "border-red-500 focus:ring-red-500/10 focus:border-red-600"
                  : "border-gray-200 focus:ring-blue-500/10 focus:border-blue-600"
                }`}
              placeholder="Select Category"
              value={job.category}
              onChange={handleCategoryChange}
              onFocus={() => setShowDropdown(true)}
              onKeyDown={handleKeyDown}
              ref={inputRef}
              autoComplete="off"
            />
            <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-gray-500">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
            {showDropdown && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                {filteredCategories.map((cat) => (
                  <div
                    key={cat}
                    className="px-4 py-2.5 hover:bg-blue-50 cursor-pointer text-sm font-medium text-gray-700 first:rounded-t-xl last:rounded-b-xl"
                    onClick={() => handleSelectCategory(cat)}
                  >
                    {cat}
                  </div>
                ))}
                {isNewCategory && (
                  <div
                    className="px-4 py-2.5 hover:bg-blue-50 cursor-pointer text-sm font-medium text-blue-600 border-t border-gray-100 flex items-center gap-1.5"
                    onClick={handleAddCategory}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                    Add &quot;{job.category.trim()}&quot;
                  </div>
                )}
              </div>
            )}
          </div>
          {errors.category && isTouched && (
            <p className="mt-1.5 text-xs text-red-500 font-semibold animate-fadeIn flex items-center gap-1">
              <svg className="w-3.5 h-3.5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errors.category}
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