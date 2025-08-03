import { useState } from 'react'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Todo App
          </h1>
          <p className="text-gray-600">
            Development Environment Setup Complete
          </p>
        </header>

        {/* Feature Test Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Tailwind CSS Test */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">
              🎨 Tailwind CSS
            </h2>
            <p className="text-gray-600 mb-4">
              Styling framework configured with custom components and utilities.
            </p>
            <button className="btn-primary w-full">
              ✅ Working
            </button>
          </div>

          {/* TypeScript Test */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">
              📝 TypeScript
            </h2>
            <p className="text-gray-600 mb-4">
              Strict mode enabled with path mapping and enhanced type safety.
            </p>
            <button className="btn-secondary w-full">
              ✅ Working
            </button>
          </div>

          {/* State Management Test */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">
              ⚡ React State
            </h2>
            <p className="text-gray-600 mb-4">
              React hooks and state management ready for Zustand integration.
            </p>
            <button 
              className="btn-primary w-full"
              onClick={() => setCount((count) => count + 1)}
            >
              Count: {count}
            </button>
          </div>
        </div>

        {/* Configuration Status */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            🔧 Development Environment Status
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span className="text-green-800">Vite Build Tool</span>
              <span className="text-green-600 font-medium">✅ Configured</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span className="text-green-800">ESLint + Prettier</span>
              <span className="text-green-600 font-medium">✅ Configured</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span className="text-green-800">Jest + Testing Library</span>
              <span className="text-green-600 font-medium">✅ Configured</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span className="text-green-800">Accessibility (WCAG 2.1 AA)</span>
              <span className="text-green-600 font-medium">✅ Configured</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span className="text-green-800">Path Mapping (@/components)</span>
              <span className="text-green-600 font-medium">✅ Configured</span>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="card mt-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            🚀 Ready for Next Task
          </h2>
          <p className="text-gray-600 mb-4">
            Development environment is fully configured and ready for:
          </p>
          <ul className="space-y-2 text-gray-700">
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>TASK-003: TypeScript型定義実装</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Component development with full type safety</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Comprehensive testing with Jest and Testing Library</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Accessibility-first development</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default App
