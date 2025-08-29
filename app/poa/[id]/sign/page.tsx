'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeftIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import BankIDModal from '@/components/BankIDModal';
import { formatDate, getStatusColor, getStatusText } from '@/lib/utils';

export default function SignPOA({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [poa, setPoa] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSigning, setIsSigning] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      const { id } = await params;
      await fetchPOA(id);
    };
    loadData();
  }, [params]);

  const fetchPOA = async (id: string) => {
    try {
      const response = await fetch(`/api/poa/${id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch POA');
      }

      const data = await response.json();
      setPoa(data);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSign = async () => {
    setIsSigning(true);
    setShowModal(false);

    try {
      const { id } = await params;
      const response = await fetch(`/api/poa/${id}/mock-principal-sign`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to sign POA');
      }

      const result = await response.json();
      setPoa(result.poa);
      
      // Redirect to success page with tokens
      router.push(`/poa/${id}/success?verify=${result.tokens.verify}&revoke=${result.tokens.revoke}`);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsSigning(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading POA...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <Link href="/" className="btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  if (!poa) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">POA not found</p>
          <Link href="/" className="btn-primary">
            Back to Home
          </Link>
        </div>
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
              <CheckCircleIcon className="h-8 w-8 text-primary-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">Sign Power of Attorney</h1>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(poa.status)}`}>
              {getStatusText(poa.status)}
            </span>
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

          {/* Sign Button */}
          {poa.status === 'DRAFT' && (
            <div className="text-center">
              <button
                onClick={() => setShowModal(true)}
                disabled={isSigning}
                className="btn-primary text-lg px-8 py-3 disabled:opacity-50"
              >
                {isSigning ? 'Signing...' : 'Proceed to BankID Sign'}
              </button>
              <p className="mt-2 text-sm text-gray-600">
                You will be redirected to BankID to sign this document
              </p>
            </div>
          )}

          {poa.status === 'ACTIVE' && (
            <div className="text-center">
              <div className="bg-green-50 border border-green-200 rounded-md p-4">
                <CheckCircleIcon className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <p className="text-green-800 font-medium">This POA has been signed and is active</p>
              </div>
            </div>
          )}

          {poa.status === 'REVOKED' && (
            <div className="text-center">
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <p className="text-red-800 font-medium">This POA has been revoked</p>
              </div>
            </div>
          )}
        </div>
      </main>

      <BankIDModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={handleSign}
        type="sign"
        isLoading={isSigning}
      />
    </div>
  );
}
