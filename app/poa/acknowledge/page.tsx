'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeftIcon, UserIcon } from '@heroicons/react/24/outline';
import BankIDModal from '@/components/BankIDModal';
import { formatDate, getStatusColor, getStatusText } from '@/lib/utils';

export default function AcknowledgePOA() {
  const router = useRouter();
  const [poaId, setPoaId] = useState('');
  const [agentPersonnummer, setAgentPersonnummer] = useState('');
  const [poa, setPoa] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAcknowledging, setIsAcknowledging] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!poaId.trim() || !agentPersonnummer.trim()) {
      setError('Please enter both POA ID and your personnummer');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // For MVP, we'll simulate finding a POA
      // In a real implementation, you'd search by POA ID and verify agent personnummer
      const mockPoa = {
        id: poaId,
        principalPersonnummer: '19850101-1234',
        agentPersonnummer: agentPersonnummer,
        agentFullName: 'Test Agent',
        scopeJson: {
          actions: [
            { key: 'parcel_pickup', label: 'Pick up parcels', enabled: true },
            { key: 'talk_to_company', label: 'Communicate with [Company]', enabled: true },
            { key: 'read_only_access', label: 'Read-only account access', enabled: false },
            { key: 'payments_cap', label: 'Make payments up to cap', enabled: true, cap_sek: 5000 },
          ],
          notes: 'Only valid for interactions with Company X and its parcel lockers.',
        },
        validFrom: new Date('2024-01-01'),
        validTo: new Date('2024-12-31'),
        status: 'ACTIVE',
        createdAt: new Date('2024-01-01'),
      };

      setPoa(mockPoa);
    } catch (error: any) {
      setError('Failed to find Power of Attorney. Please check the ID and your personnummer.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAcknowledge = async () => {
    setIsAcknowledging(true);
    setShowModal(false);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setIsSuccess(true);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsAcknowledging(false);
    }
  };

  if (isSuccess) {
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
            <UserIcon className="h-16 w-16 text-green-600 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Power of Attorney Acknowledged Successfully</h1>
            <p className="text-gray-600 mb-6">
              You have successfully acknowledged the Power of Attorney. You can now act on behalf of the principal 
              according to the specified scope of authority.
            </p>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <p className="text-green-800 font-medium">Acknowledged at: {formatDate(new Date())}</p>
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
          <div className="flex items-center mb-6">
            <UserIcon className="h-8 w-8 text-primary-600 mr-3" />
            <h1 className="text-2xl font-bold text-gray-900">Acknowledge Power of Attorney</h1>
          </div>

          {!poa ? (
            <div>
              <p className="text-gray-600 mb-6">
                Enter the Power of Attorney ID and your personnummer to acknowledge the document.
              </p>

              <form onSubmit={handleSearch} className="space-y-4">
                <div>
                  <label htmlFor="poaId" className="block text-sm font-medium text-gray-700">
                    Power of Attorney ID *
                  </label>
                  <input
                    type="text"
                    id="poaId"
                    value={poaId}
                    onChange={(e) => setPoaId(e.target.value)}
                    placeholder="Enter POA ID"
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="agentPersonnummer" className="block text-sm font-medium text-gray-700">
                    Your Personnummer *
                  </label>
                  <input
                    type="text"
                    id="agentPersonnummer"
                    value={agentPersonnummer}
                    onChange={(e) => setAgentPersonnummer(e.target.value)}
                    placeholder="YYYYMMDD-XXXX"
                    className="input-field"
                    required
                  />
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-md p-4">
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary w-full disabled:opacity-50"
                >
                  {isLoading ? 'Searching...' : 'Search Power of Attorney'}
                </button>
              </form>
            </div>
          ) : (
            <div>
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

              <div className="flex items-center justify-between mb-6">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(poa.status)}`}>
                  {getStatusText(poa.status)}
                </span>
              </div>

              {/* Acknowledge Button */}
              {poa.status === 'ACTIVE' && (
                <div className="text-center">
                  <button
                    onClick={() => setShowModal(true)}
                    disabled={isAcknowledging}
                    className="btn-primary text-lg px-8 py-3 disabled:opacity-50"
                  >
                    {isAcknowledging ? 'Acknowledging...' : 'Acknowledge with BankID'}
                  </button>
                  <p className="mt-2 text-sm text-gray-600">
                    You will be redirected to BankID to acknowledge this Power of Attorney
                  </p>
                </div>
              )}

              {poa.status === 'REVOKED' && (
                <div className="text-center">
                  <div className="bg-red-50 border border-red-200 rounded-md p-4">
                    <p className="text-red-800 font-medium">This Power of Attorney has been revoked and cannot be acknowledged</p>
                  </div>
                </div>
              )}

              {poa.status === 'EXPIRED' && (
                <div className="text-center">
                  <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                    <p className="text-yellow-800 font-medium">This Power of Attorney has expired and cannot be acknowledged</p>
                  </div>
                </div>
              )}

              {poa.status === 'DRAFT' && (
                <div className="text-center">
                  <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
                    <p className="text-gray-800 font-medium">This Power of Attorney is still a draft and cannot be acknowledged</p>
                  </div>
                </div>
              )}

              <div className="mt-6 text-center">
                <button
                  onClick={() => {
                    setPoa(null);
                    setPoaId('');
                    setAgentPersonnummer('');
                    setError(null);
                  }}
                  className="btn-secondary"
                >
                  Search Another POA
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      <BankIDModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={handleAcknowledge}
        type="acknowledge"
        isLoading={isAcknowledging}
      />
    </div>
  );
}
