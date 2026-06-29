import { CheckIcon } from "@heroicons/react/24/solid";

export default function StepSidebar({ activeStep, scrollTo, refs, stepValidity }) {
  const steps = [
    { id: 1, label: "Job Details", desc: "Title & description", ref: refs.step1Ref, isValid: stepValidity?.[1] },
    { id: 2, label: "Workers", desc: "Skills & urgency", ref: refs.step2Ref, isValid: stepValidity?.[2] },
    { id: 3, label: "Location", desc: "Where & when", ref: refs.step3Ref, isValid: stepValidity?.[3] },
    { id: 4, label: "Budget", desc: "Rates & review", ref: refs.step4Ref, isValid: stepValidity?.[4] }
  ];

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <div className="w-80 bg-white/80 backdrop-blur-md border-r border-gray-200/50 h-full p-8 relative hidden md:flex flex-col justify-between select-none">
        <div>
          <div className="mb-10">
            <span className="text-xs font-bold tracking-wider text-blue-600 uppercase">
              Create a Listing
            </span>
            <h2 className="text-2xl font-bold text-gray-900 mt-1">
              Post a Job
            </h2>
          </div>

          <div className="space-y-10 relative">
            {/* Background Line */}
            <div className="absolute left-[19px] top-[20px] bottom-[20px] w-[2px] bg-gray-100 rounded-full"></div>
            {/* Active Filled Line */}
            <div 
              className="absolute left-[19px] top-[20px] w-[2px] bg-blue-600 rounded-full transition-all duration-500 ease-in-out"
              style={{ height: `${(activeStep - 1) * 80}px` }}
            ></div>

            {steps.map((step) => {
              const isDone = step.isValid;
              const isActive = activeStep === step.id;

              return (
                <div
                  key={step.id}
                  onClick={() => scrollTo(step.ref, step.id)}
                  className="flex items-center gap-4 cursor-pointer group transition-all duration-300"
                >
                  {/* CIRCLE */}
                  <div className={`
                    w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm z-10 border-2
                    transition-all duration-500 ease-in-out transform
                    ${isDone
                      ? "bg-emerald-500 border-emerald-500 text-white scale-100"
                      : isActive
                      ? "bg-blue-600 border-blue-600 text-white scale-110 shadow-[0_0_15px_rgba(37,99,235,0.4)] ring-4 ring-blue-50"
                      : "bg-white border-gray-200 text-gray-400 group-hover:border-gray-300 group-hover:text-gray-600"}
                  `}>
                    {isDone ? (
                      <CheckIcon className="w-5 h-5 stroke-[2.5]" />
                    ) : (
                      step.id
                    )}
                  </div>

                  {/* LABEL */}
                  <div>
                    <p className={`text-sm font-semibold transition-colors duration-300 ${
                      isActive ? "text-blue-600 font-bold" : isDone ? "text-gray-900" : "text-gray-450 group-hover:text-gray-600"
                    }`}>
                      {step.label}
                    </p>
                    <p className={`text-xs transition-colors duration-300 ${
                      isActive ? "text-blue-500/80" : "text-gray-400"
                    }`}>
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="text-xs text-gray-400 font-medium">
          Secure Onboarding • GetDone
        </div>
      </div>

      {/* MOBILE TOP HORIZONTAL STEPPER */}
      <div className="md:hidden bg-white/95 backdrop-blur-md border-b border-gray-200/60 w-full px-6 py-4 sticky top-0 z-40 flex flex-col gap-2 select-none shadow-sm">
        <div className="flex justify-between items-center">
          <span className="text-xs font-bold tracking-wider text-blue-600 uppercase">
            Post a Job
          </span>
          <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full uppercase">
            Step {activeStep} of {steps.length}
          </span>
        </div>
        
        <div className="flex justify-between items-center relative mt-2 px-2">
          {/* Horizontal Background Line */}
          <div className="absolute left-[30px] right-[30px] top-[14px] h-[2px] bg-gray-100 rounded-full -z-10"></div>
          {/* Horizontal Active Line */}
          <div 
            className="absolute left-[30px] top-[14px] h-[2px] bg-blue-600 rounded-full -z-10 transition-all duration-500 ease-in-out"
            style={{ 
              width: `calc(${((activeStep - 1) / (steps.length - 1)) * 100}% - ${((activeStep - 1) / (steps.length - 1)) * 16}px)`
            }}
          ></div>

          {steps.map((step) => {
            const isDone = step.isValid;
            const isActive = activeStep === step.id;

            return (
              <div
                key={step.id}
                onClick={() => scrollTo(step.ref, step.id)}
                className="flex flex-col items-center cursor-pointer transition-all duration-300"
              >
                <div className={`
                  w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border-2 z-10
                  transition-all duration-500 ease-in-out transform
                  ${isDone
                    ? "bg-emerald-500 border-emerald-500 text-white scale-100"
                    : isActive
                    ? "bg-blue-600 border-blue-600 text-white scale-110 shadow-[0_0_10px_rgba(37,99,235,0.4)]"
                    : "bg-white border-gray-200 text-gray-400"}
                `}>
                  {isDone ? (
                    <CheckIcon className="w-4 h-4 stroke-[2.5]" />
                  ) : (
                    step.id
                  )}
                </div>
                <span className={`text-[10px] font-semibold mt-1 transition-colors duration-300 ${
                  isActive ? "text-blue-600 font-bold" : isDone ? "text-gray-800" : "text-gray-400"
                }`}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}