import step1Img from "../assets/step1-phone(1)(1).png";
import step2Img from "../assets/step2-phone(2)(1).png";
import step3Img from "../assets/step3-phone(1).png";

export default function HowItWorks() {
  const steps = [
    {
      num: "01",
      title: "Choose Your Goal",
      desc: "Need skilled workers for a task or looking for work opportunities? With a single account, you can hire professionals or offer your services to nearby customers.",
      img: step1Img,
    },
    {
      num: "02",
      title: "Connect With The Right People",
      desc: "Receive bids from professionals, compare ratings and reviews, chat directly, and choose the best match for your needs.",
      img: step2Img,
      reverse: true,
    },
    {
      num: "03",
      title: "Get The Job Done",
      desc: "Manage bookings, track progress, complete secure payments, and leave reviews after successful completion of the work.",
      img: step3Img,
    },
  ];

  return (
    <section id="how-it-works" className="relative py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-16 md:mb-20 text-center md:text-left">
          <span className="glass inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold text-electric border border-electric/20 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-electric animate-pulse" />
            How GetDone Works
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-white max-w-3xl leading-tight">
            Hire Workers or{" "}
            <span className="bg-gradient-to-r from-electric to-neon bg-clip-text text-transparent">
              Find Work
            </span>{" "}
            in 3 Simple Steps
          </h2>
        </div>

        {steps.map((step, i) => (
          <div key={step.num} className={`grid md:grid-cols-2 gap-10 md:gap-16 items-center mb-20 md:mb-28 ${i === steps.length - 1 ? "mb-0" : ""}`}>
            <div className={`${step.reverse ? "order-2 md:order-2" : ""}`}>
              <span className="text-6xl md:text-7xl font-black bg-gradient-to-br from-electric/20 to-neon/20 bg-clip-text text-transparent select-none" aria-hidden="true">
                {step.num}
              </span>
              <h3 className="text-2xl md:text-3xl font-bold text-white mt-3 mb-4">
                {step.title}
              </h3>
              <p className="text-base md:text-lg text-slate-400 leading-relaxed">
                {step.desc}
              </p>
            </div>

            <div className={`relative flex justify-center items-center py-8 md:py-0 ${step.reverse ? "order-1 md:order-1" : ""}`}>
              <div className="absolute w-48 h-48 md:w-72 md:h-72 rounded-full bg-gradient-to-br from-electric/10 via-electric/5 to-neon/10 blur-2xl" />
              <div className="glass rounded-2xl p-3 border border-white/10 shadow-xl">
                <img src={step.img} alt={step.title} className="relative z-10 w-36 md:w-52" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
