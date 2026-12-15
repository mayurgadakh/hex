import Header from "@/components/Header";
import IntegrationBanner from "@/components/IntegrationBanner";
import RoiCalculator from "@/components/RoiCalculator";
import LeadForm from "@/components/LeadForm";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div id="top" className="bg-gradient-to-b from-[#edf5ff] via-[#e6f1ff] to-[#edf5ff]">
      <Header />
      <main>
        <h1 className="sr-only">KlearStack — Document AI with fraud, compliance and audit checks built in</h1>
        <IntegrationBanner />
        <RoiCalculator />
        <LeadForm />
      </main>
      <Footer />
    </div>
  );
}
