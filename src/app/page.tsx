import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100">
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-3xl font-bold text-gray-900">Digital Logic Circuits</h1>
            <Link href="/login" className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium transition-colors">
              Get Started
            </Link>
          </div>
        </div>
      </div>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h2 className="text-5xl font-extrabold text-gray-900 mb-6">Build Digital Logic Circuits</h2>
          <p className="mt-4 text-xl text-gray-600 mb-8">Design, simulate, and visualize digital logic circuits with ease</p>
          
          {/* Features */}
          <div className="grid md:grid-cols-3 gap-8 mt-12 mb-12">
            <div className="bg-white p-6 rounded-xl shadow-md">
              <div className="text-4xl mb-4">🔌</div>
              <h3 className="text-xl font-bold mb-2">Drag & Drop</h3>
              <p className="text-gray-600">Intuitive interface for building circuits</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-bold mb-2">Real-Time Simulation</h3>
              <p className="text-gray-600">See your circuits come to life instantly</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-bold mb-2">Truth Tables</h3>
              <p className="text-gray-600">Automatic truth table generation</p>
            </div>
          </div>

          <div className="mt-8">
            <Link href="/login" className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-lg text-lg font-medium transition-colors inline-block">
              Start Building Now →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
