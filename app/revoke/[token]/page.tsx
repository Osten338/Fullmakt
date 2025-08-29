'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeftIcon, XCircleIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import BankIDModal from '@/components/BankIDModal';
import { formatDate, getStatusColor, getStatusText } from '@/lib/utils';

export default function RevokePOA({ params }: { params: Promise<{ token: string }> }) {
  const [poa, setPoa] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRevoking, setIsRevoking] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isRevoked, setIsRevoked] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      const { token } = await params;
      await fetchPOA(token);
    };
    loadData();
  }, [params]);

  const fetchPOA = async (token: string) => {
    try {
      const response = await fetch(`/api/verify/${token}`);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch POA');
      }

      const data = await response.json();
      setPoa(data);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRevoke = async () => {
    setIsRevoking(true);
    setShowModal(false);

    try {
      const { token } = await params;
      const response = await fetch(`/api/revoke/${token}`, {
        method: 'POST',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to revoke POA');
      }

      const result = await response.json();
      setPoa(result.poa);
      setIsRevoked(true);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsRevoking(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading Power of Attorney...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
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
            <XCircleIcon className="h-16 w-16 text-red-600 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Error</h1>
            <p className="text-gray-600 mb-6">{error}</p>
            <Link href="/" className="btn-primary">
              Back to Home
            </Link>
          </div>
        </main>
      </div>
    );
  }

  if (!poa) {
    return (
      <div className="min-h-screen bg-gray-50">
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
            <XCircleIcon className="h-16 w-16 text-red-600 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Power of Attorney Not Found</h1>
            <p className="text-gray-600 mb-6">The requested Power of Attorney could not be found.</p>
            <Link href="/" className="btn-primary">
              Back to Home
            </Link>
          </div>
        </main>
      </div>
    );
  }

  if (isRevoked) {
    return (
      <div className="min-h-screen bg-gray-50">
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
            <CheckCircleIcon className="h-16 w-16 text-green-600 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Power of Attorney Revoked Successfully</h1>
            <p className="text-gray-600 mb-6">
              The Power of Attorney has been revoked and is no longer valid.
            </p>
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-800 font-medium">Revoked at: {formatDate(new Date())}</p>
            </div>
            <Link href="/" className="btn-primary">
              Back to Home
            </Link>
          </div>
        </main>
      </div>
    );
  }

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
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <XCircleIcon className="h-8 w-8 text-red-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">Revoke Power of Attorney</h1>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(poa.status)}`}>
              {getStatusText(poa.status)}
            </span>
          </div>

          {/* Warning */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <XCircleIcon className="h-6 w-6 text-red-600 mr-3" />
              <div>
                <h3 className="text-red-900 font-medium">Warning</h3>
                <p className="text-red-800 text-sm">
                  This action will revoke the Power of Attorney immediately. This action cannot be undone.
                </p>
              </div>
            </div>
          </div>

          {/* POA Summary */}
          <div className="bg-gray-50 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Document Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-700">Principal</p>
                <p className="text-sm text-gray-900">{poa.principalPersonnummer}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Agent</p>
                <p className="text-sm text-gray-900">{poa.agentFullName}</p>
                <p className="text-sm text-gray-600">{poa.agentPersonnummer}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Valid From</p>
                <p className="text-sm text-gray-900">{formatDate(poa.validFrom)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Valid To</p>
                <p className="text-sm text-gray-900">
                  {poa.validTo ? formatDate(poa.validTo) : 'No expiration'}
                </p>
              </div>
            </div>

            {/* Scope */}
            <div className="mt-4">
              <p className="text-sm font-medium text-gray-700 mb-2">Scope of Authority</p>
              <div className="space-y-2">
                {poa.scopeJson.actions.map((action: any, index: number) => (
                  <div key={index} className="flex items-center">
                    <div className={`w-2 h-2 rounded-full mr-3 ${action.enabled ? 'bg-green-500' : 'bg-gray-300'}`} />
                    <span className={`text-sm ${action.enabled ? 'text-gray-900' : 'text-gray-500'}`}>
                      {action.label}
                      {action.enabled && action.cap_sek && ` (up to ${action.cap_sek} SEK)`}
                    </span>
                  </div>
                ))}
              </div>
              {poa.scopeJson.notes && (
                <div className="mt-3 p-3 bg-blue-50 rounded-md">
                  <p className="text-sm text-blue-800">{poa.scopeJson.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Revoke Button */}
          {poa.status === 'ACTIVE' && (
            <div className="text-center">
              <button
                onClick={() => setShowModal(true)}
                disabled={isRevoking}
                className="btn-danger text-lg px-8 py-3 disabled:opacity-50"
              >
                {isRevoking ? 'Revoking...' : 'Revoke Power of Attorney'}
              </button>
              <p className="mt-2 text-sm text-gray-600">
                You will be redirected to BankID to confirm the revocation
              </p>
            </div>
          )}

          {poa.status === 'REVOKED' && (
            <div className="text-center">
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <XCircleIcon className="h-8 w-8 text-red-600 mx-auto mb-2" />
                <p className="text-red-800 font-medium">This Power of Attorney has already been revoked</p>
              </div>
            </div>
          )}

          {poa.status === 'EXPIRED' && (
            <div className="text-center">
              <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                <p className="text-yellow-800 font-medium">This Power of Attorney has already expired</p>
              </div>
            </div>
          )}

          {poa.status === 'DRAFT' && (
            <div className="text-center">
              <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
                <p className="text-gray-800 font-medium">This Power of Attorney is still a draft and cannot be revoked</p>
              </div>
            </div>
          )}
        </div>
      </main>

      <BankIDModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={handleRevoke}
        type="revoke"
        isLoading={isRevoking}
      />
    </div>
  );
}
