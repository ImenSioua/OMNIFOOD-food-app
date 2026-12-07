import Hero from "../components/Hero";
import How from "../components/How";
import Meals from "../components/Meals";
import Testimonials from "../components/Testimonials";
import Pricing from "../components/Pricing";
import CTA from "../components/CTA"; // ✅ Import du composant CTA avec login + register

function Home() {
  return (
    <>
      <Hero />
      <How />
      <Meals />
      <Testimonials />
      <Pricing />
      <CTA /> {/* ✅ La section avec Register (original) + Login (nouveau) */}
    </>
  );
}

export default Home;
