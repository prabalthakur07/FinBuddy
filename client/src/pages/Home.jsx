import Hero from "../components/hero";
import Features from "../components/features";
import Stats from "../components/stats";
import Footer from "../components/footer";

function Home() {
  return (
    <div className="bg-gray-950 min-h-screen">
      <Hero />
      <Features />
      <Stats />
      <Footer />
    </div>
  );
}

export default Home;