
import Navbar from "../../components/navbar";

export default function AIPage() {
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
          Alamatika AI
        </h1>

        <p className="text-gray-300 text-center mt-5 max-w-2xl mx-auto">
          Explore AI-powered tools for creativity,
          learning, productivity and everyday tasks.
        </p>

        <div className="grid md:grid-cols-3 gap-6 mt-16">
          {[
            {
              title: "AI Assistant",
              description: "An assistant for questions, ideas and information.",
            },
            {
              title: "AI Writing",
              description: "Get help creating and improving written content.",
            },
            {
              title: "AI Tools",
              description: "Discover useful AI-powered tools and features.",
            },
          ].map((tool) => (
            <div
              key={tool.title}
              className="bg-black/50 border border-yellow-500/20 rounded-2xl p-7"
            >
              <h2 className="text-xl font-bold text-yellow-400">
                {tool.title}
              </h2>
              <p className="text-gray-300 mt-4 leading-7">
                {tool.description}
              </p>
              <span className="block text-sm text-gray-500 mt-6">
                Coming soon
              </span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
