'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircleIcon, ArrowLeftIcon, ClipboardDocumentIcon } from '@heroicons/react/24/outline';

export default function POASuccess({ params }: { params: Promise<{ id: string }> }) {
  const searchParams = useSearchParams();
  const verifyToken = searchParams.get('verify');
  const revokeToken = searchParams.get('revoke');
  const [copied, setCopied] = useState<string | null>(null);

  const verifyUrl = `${window.location.origin}/verify/${verifyToken}`;
  const revokeUrl = `${window.location.origin}/revoke/${revokeToken}`;

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);
      setTimeout(() => setCopied(null), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center py-6">
            <Link href="/" className="flex items-center text-gray-600 hover:text-gray-900">
              <ArrowLeftIcon className="h-5 w-5 mr-2" />
              Back to Home
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card text-center">
          <div className="mb-6">
            <CheckCircleIcon className="h-16 w-16 text-green-600 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Power of Attorney Created Successfully!</h1>
            <p className="text-lg text-gray-600">
              Your Power of Attorney has been signed and is now active.
            </p>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-8">
            <h2 className="text-xl font-semibold text-green-900 mb-4">Important Links</h2>
            <p className="text-green-800 mb-6">
              Save these links for future reference. You can share the verification link with third parties 
              who need to verify the Power of Attorney.
            </p>

            {/* Verification Link */}
            <div className="mb-6">
              <h3 className="text-lg font-medium text-green-900 mb-3">Verification Link</h3>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={verifyUrl}
                  readOnly
                  className="flex-1 input-field bg-white"
                />
                <button
                  onClick={() => copyToClipboard(verifyUrl, 'verify')}
                  className="btn-primary flex items-center space-x-2"
                >
                  <ClipboardDocumentIcon className="h-4 w-4" />
                  <span>{copied === 'verify' ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
              <p className="text-sm text-green-700 mt-2">
                Share this link with third parties to verify the Power of Attorney
              </p>
            </div>

            {/* Revocation Link */}
            <div>
              <h3 className="text-lg font-medium text-red-900 mb-3">Revocation Link</h3>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={revokeUrl}
                  readOnly
                  className="flex-1 input-field bg-white"
                />
                <button
                  onClick={() => copyToClipboard(revokeUrl, 'revoke')}
                  className="btn-danger flex items-center space-x-2"
                >
                  <ClipboardDocumentIcon className="h-4 w-4" />
                  <span>{copied === 'revoke' ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
              <p className="text-sm text-red-700 mt-2">
                Use this link to revoke the Power of Attorney if needed
              </p>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
            <h3 className="text-lg font-medium text-blue-900 mb-3">Next Steps</h3>
            <div className="text-left space-y-3">
              <div className="flex items-start">
                <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium mr-3 mt-0.5">
                  1
                </div>
                <div>
                  <p className="text-blue-900 font-medium">Share with Agent</p>
                  <p className="text-blue-800 text-sm">
                    Send the verification link to your agent so they can acknowledge the Power of Attorney.
                  </p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium mr-3 mt-0.5">
                  2
                </div>
                <div>
                  <p className="text-blue-900 font-medium">Agent Acknowledgment</p>
                  <p className="text-blue-800 text-sm">
                    Your agent needs to acknowledge the Power of Attorney using their BankID.
                  </p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium mr-3 mt-0.5">
                  3
                </div>
                <div>
                  <p className="text-blue-900 font-medium">Ready to Use</p>
                  <p className="text-blue-800 text-sm">
                    Once acknowledged, the Power of Attorney is ready for use by third parties.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center space-x-4">
            <Link href="/dashboard" className="btn-primary">
              Go to Dashboard
            </Link>
            <Link href="/" className="btn-secondary">
              Back to Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
