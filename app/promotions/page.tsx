
import Navbar from "../../components/navbar";

export default function PromotionsPage() {
  return (
    <main
      className="min-h-screen bg-cover bg-center text-white pt-32 px-6"
      style={{
        backgroundImage: "url('/backgrounds/home-v3.jpg')",
      }}
    >
      <Navbar />

      <section className="max-w-6xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold text-yellow-400 text-center">
          Promotions
        </h1>

        <p className="text-gray-300 text-center mt-5 max-w-2xl mx-auto">
          Discover useful websites, services, referral
          codes and promotions shared by the community.
        </p>

        <div className="mt-14 bg-black/50 border border-yellow-500/20 rounded-2xl p-8 text-center">
          <h2 className="text-2xl font-bold text-yellow-400">
            Share Something Useful
          </h2>

          <p className="text-gray-300 mt-4">
            Promote websites, share referral codes
            and help others discover useful services.
          </p>

          <p className="text-gray-500 text-sm mt-6">
            Community promotions coming soon.
          </p>
        </div>
      </section>
    </main>
  );
}
