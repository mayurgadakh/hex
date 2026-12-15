import { Arrow } from "./icons";
export default function IntegrationBanner() {
  return (
    <section aria-labelledby="int-h" className="mx-auto mt-16 w-full max-w-[1008px] px-4 sm:px-6 md:mt-20">
      <div className="rounded-[28px] border border-brand/30 bg-gradient-to-b from-[#95bff0] to-[#d4e7ff] px-5 py-12 text-center md:pb-11 md:pt-[45px]">
        <h2 id="int-h" className="font-display text-[26px] font-semibold leading-tight text-black sm:text-[36px] md:text-[44px] md:leading-[60px]">Already Using SAP, Tally Or QuickBooks?<br /><span className="text-amber">We Integrates With All!</span></h2>
        <a href="#demo" className="btn-primary mt-9 inline-flex h-[52px] items-center gap-2 rounded-full px-8 text-[16px] font-semibold">Get A Free Demo <Arrow /></a>
      </div>
    </section>
  );
}
