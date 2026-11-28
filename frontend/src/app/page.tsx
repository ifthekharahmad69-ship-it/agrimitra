import { Camera, ClipboardList, Languages, Mic, ShieldCheck, BookOpenCheck, ScanSearch } from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { MultilingualSection } from "@/components/landing/MultilingualSection";
import { Footer } from "@/components/landing/Footer";
import { ButtonLink } from "@/components/ui/Button";
import { DISEASE_LABELS } from "@/lib/diseases";

const steps = [
  {
    icon: Camera,
    title: "Photograph a leaf",
    body: "Take a clear photo of one affected leaf in daylight, or upload one you already have.",
  },
  {
    icon: ScanSearch,
    title: "Get a prediction and its confidence",
    body: "The model names the most likely disease and says how sure it is. If it is unsure, the app tells you to retake the photo or ask an expert.",
  },
  {
    icon: BookOpenCheck,
    title: "Read the guidance, ask questions",
    body: "See symptoms, causes and prevention, then ask the assistant to explain anything in your language.",
  },
];

const features = [
  {
    icon: ScanSearch,
    title: "Disease detection from a photo",
    body: "A fine-tuned EfficientNet-B0 model recognises nine rice diseases and healthy leaves.",
  },
  {
    icon: ShieldCheck,
    title: "Honest about uncertainty",
    body: "Every result shows the model's confidence. Low-confidence results ask for a better photo or expert confirmation.",
  },
  {
    icon: BookOpenCheck,
    title: "Verified knowledge base",
    body: "Management advice comes from sourced reference entries. Where none is on file, the app says so.",
  },
  {
    icon: Languages,
    title: "Telugu, Hindi and English",
    body: "Interface and assistant work in all three, with simple explanations written for farmers.",
  },
  {
    icon: Mic,
    title: "Voice in, voice out",
    body: "Speak your question and listen to the answer, for farmers who prefer not to read or type.",
  },
  {
    icon: ClipboardList,
    title: "History and reports",
    body: "Every saved check keeps its photo, result and date. Download a report to share with an advisor.",
  },
];

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />

        <section id="how" className="border-y border-paddy-100 bg-paddy-50 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="max-w-xl text-3xl font-semibold text-paddy-900 sm:text-4xl">From leaf to answer in three steps</h2>
            <ol className="mt-12 grid gap-10 md:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s.title} className="relative">
                  <span className="font-display text-5xl font-semibold text-paddy-300">{i + 1}</span>
                  <div className="mt-3 flex items-center gap-2 text-paddy-900">
                    <s.icon className="h-5 w-5 text-paddy-600" aria-hidden="true" />
                    <h3 className="text-xl font-semibold">{s.title}</h3>
                  </div>
                  <p className="mt-2 leading-relaxed text-paddy-900/75">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <h2 className="max-w-xl text-3xl font-semibold text-paddy-900 sm:text-4xl">Built to be useful, and honest about its limits</h2>
          <dl className="mt-12 grid gap-x-16 md:grid-cols-2">
            {features.map((f) => (
              <div key={f.title} className="flex gap-4 border-t border-paddy-200 py-7">
                <f.icon className="mt-1 h-6 w-6 shrink-0 text-paddy-600" aria-hidden="true" />
                <div>
                  <dt className="text-lg font-semibold text-paddy-900">{f.title}</dt>
                  <dd className="mt-1 leading-relaxed text-paddy-900/75">{f.body}</dd>
                </div>
              </div>
            ))}
          </dl>
        </section>

        <section id="crops" className="bg-straw-100/60 py-20">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 md:grid-cols-[0.8fr_1.2fr]">
            <div>
              <h2 className="text-3xl font-semibold text-paddy-900 sm:text-4xl">Supported crops</h2>
              <p className="mt-4 leading-relaxed text-paddy-900/75">
                Rice is the only crop supported today. Other crops are not available yet, and the app will not guess at
                crops it was not trained on.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-paddy-900">Rice: 10 classes the model can recognise</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {Object.values(DISEASE_LABELS).map((label) => (
                  <li key={label} className="rounded-full border border-soil-100 bg-white px-3.5 py-1.5 text-sm text-soil-700">
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <MultilingualSection />

        <section className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6">
          <h2 className="text-3xl font-semibold text-paddy-900 sm:text-4xl">Have a leaf you are worried about?</h2>
          <p className="mx-auto mt-3 max-w-lg text-paddy-900/70">Create a free account, upload a photo and see what the model finds.</p>
          <div className="mt-6 flex justify-center">
            <ButtonLink href="/detect" className="px-7">
              Upload crop image
            </ButtonLink>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
