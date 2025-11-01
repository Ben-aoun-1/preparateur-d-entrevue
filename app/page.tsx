import InterviewSetup from '@/components/InterviewSetup';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header/Navigation */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">
              Interview Simulator
            </h1>
            <Link
              href="/history"
              className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
            >
              History
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl mb-4">
            Master Your Interview Skills
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Practice with AI-powered interviews tailored to your target role.
            Get instant feedback and improve your performance.
          </p>
        </div>

        {/* Interview Setup Component */}
        <InterviewSetup />
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t bg-white/50">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-gray-500">
            Powered by OpenAI GPT-3.5 & Whisper API
          </p>
        </div>
      </footer>
    </div>
  );
}
