import Link from 'next/link'
import { DocumentTextIcon, UserIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <DocumentTextIcon className="h-8 w-8 text-primary-600" />
              <h1 className="ml-2 text-2xl font-bold text-gray-900">Fullmakt</h1>
            </div>
            <div className="flex space-x-4">
              <Link href="/login" className="text-primary-600 hover:text-primary-700 font-medium">
                Log in
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Power of Attorney Management
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Create, manage, and verify Power of Attorney documents securely. 
            Built for Swedish legal requirements with BankID integration.
          </p>
        </div>

        {/* Action Cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Create PoA */}
          <div className="bg-white rounded-lg shadow-lg p-8 text-center hover:shadow-xl transition-shadow duration-300">
            <div className="bg-primary-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <DocumentTextIcon className="h-8 w-8 text-primary-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Create a Power of Attorney
            </h3>
            <p className="text-gray-600 mb-6">
              As a Principal, create and sign a Power of Attorney document for your Agent.
            </p>
            <Link 
              href="/poa/new" 
              className="btn-primary inline-block w-full"
            >
              Create PoA
            </Link>
          </div>

          {/* Acknowledge PoA */}
          <div className="bg-white rounded-lg shadow-lg p-8 text-center hover:shadow-xl transition-shadow duration-300">
            <div className="bg-green-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <UserIcon className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Acknowledge a Power of Attorney
            </h3>
            <p className="text-gray-600 mb-6">
              As an Agent, acknowledge and accept a Power of Attorney document.
            </p>
            <Link 
              href="/poa/acknowledge" 
              className="btn-primary inline-block w-full"
            >
              Acknowledge PoA
            </Link>
          </div>

          {/* Verify PoA */}
          <div className="bg-white rounded-lg shadow-lg p-8 text-center hover:shadow-xl transition-shadow duration-300">
            <div className="bg-blue-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <MagnifyingGlassIcon className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Verify a Power of Attorney
            </h3>
            <p className="text-gray-600 mb-6">
              Verify the status and details of any Power of Attorney document.
            </p>
            <Link 
              href="/verify" 
              className="btn-primary inline-block w-full"
            >
              Verify PoA
            </Link>
          </div>
        </div>

        {/* Features Section */}
        <div className="mt-20">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Key Features
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-primary-100 rounded-full p-3 w-12 h-12 mx-auto mb-4 flex items-center justify-center">
                <DocumentTextIcon className="h-6 w-6 text-primary-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Digital Signing</h3>
              <p className="text-gray-600 text-sm">BankID integration for secure digital signatures</p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 rounded-full p-3 w-12 h-12 mx-auto mb-4 flex items-center justify-center">
                <UserIcon className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Agent Acknowledgment</h3>
              <p className="text-gray-600 text-sm">Agents can acknowledge and accept PoA documents</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 rounded-full p-3 w-12 h-12 mx-auto mb-4 flex items-center justify-center">
                <MagnifyingGlassIcon className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Public Verification</h3>
              <p className="text-gray-600 text-sm">Anyone can verify PoA status and authenticity</p>
            </div>
            <div className="text-center">
              <div className="bg-red-100 rounded-full p-3 w-12 h-12 mx-auto mb-4 flex items-center justify-center">
                <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Easy Revocation</h3>
              <p className="text-gray-600 text-sm">Principals can revoke PoA documents instantly</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p>&copy; 2024 Fullmakt. Power of Attorney Management System.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
