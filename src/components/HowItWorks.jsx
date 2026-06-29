import step1Img from "../assets/step1-phone(1)(1).png";
import step2Img from "../assets/step2-phone(2)(1).png";
import step3Img from "../assets/step3-phone(1).png";

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-6">

        {/* Section Header */}
        <div className="mb-20">
          <p className="text-blue-600 font-semibold uppercase tracking-wider mb-3">
            How GetDone Works
          </p>

          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 max-w-3xl">
            Hire Workers or Find Work in 3 Simple Steps
          </h2>
        </div>

        {/* Step 1 */}
        <div className="grid md:grid-cols-2 gap-16 items-center mb-24">
          <div>
            <p className="text-7xl md:text-8xl font-bold text-gray-300">
              01
            </p>

            <h3 className="text-3xl font-bold text-gray-900 mt-4 mb-5">
              Choose Your Goal
            </h3>

            <p className="text-lg text-gray-600 leading-relaxed">
              Need skilled workers for a task or looking for work
              opportunities? With a single account, you can hire
              professionals or offer your services to nearby customers.
            </p>
          </div>

          <div className="relative w-full flex justify-center items-center py-10 md:py-0">
            <div className="absolute w-56 h-56 md:w-80 md:h-80 bg-blue-100 rounded-full z-0"></div>
            <div className="absolute w-44 h-44 md:w-64 md:h-64 bg-blue-200 rounded-full z-1"></div>

            {/* Phone Image */}
            <img
              src={step1Img}
              alt="Choose Your Goal"
              className="relative z-10 w-40 md:w-56"
            />
          </div>
        </div>

        {/* Step 2 */}
        <div className="grid md:grid-cols-2 gap-16 items-center mb-24">
          <div className="relative flex justify-center items-center order-2 md:order-1 py-10 md:py-0">
            {/* Outer Circle */}
            <div className="absolute w-56 h-56 md:w-80 md:h-80 bg-blue-100 rounded-full z-0"></div>
            <div className="absolute w-44 h-44 md:w-64 md:h-64 bg-blue-200 rounded-full z-1"></div>

            {/* Phone Image */}
            <img
              src={step2Img}
              alt="Connect With Professionals"
              className="relative z-10 w-40 md:w-56"
            />
          </div>

          <div className="order-1 md:order-2">
            <p className="text-7xl md:text-8xl font-bold text-gray-300">
              02
            </p>

            <h3 className="text-3xl font-bold text-gray-900 mt-4 mb-5">
              Connect With The Right People
            </h3>

            <p className="text-lg text-gray-600 leading-relaxed">
              Receive bids from professionals, compare ratings and reviews,
              chat directly, and choose the best match for your needs.
            </p>
          </div>
        </div>

        {/* Step 3 */}
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div>
            <p className="text-7xl md:text-8xl font-bold text-gray-300">
              03
            </p>

            <h3 className="text-3xl font-bold text-gray-900 mt-4 mb-5">
              Get The Job Done
            </h3>

            <p className="text-lg text-gray-600 leading-relaxed">
              Manage bookings, track progress, complete secure payments,
              and leave reviews after successful completion of the work.
            </p>
          </div>

          <div className="relative flex justify-center items-center py-10 md:py-0">
            <div className="absolute w-56 h-56 md:w-80 md:h-80 bg-blue-100 rounded-full z-0"></div>
            <div className="absolute w-44 h-44 md:w-64 md:h-64 bg-blue-200 rounded-full z-1"></div>

            {/* Phone Image */}
            <img
              src={step3Img}
              alt="Get The Job Done"
              className="relative z-10 w-40 md:w-56"
            />
          </div>
        </div>

      </div>
    </section>
  );
}