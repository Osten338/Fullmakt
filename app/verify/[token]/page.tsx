'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeftIcon, CheckCircleIcon, XCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { formatDate, getStatusColor, getStatusText } from '@/lib/utils';

export default function VerifyPOA({ params }: { params: Promise<{ token: string }> }) {
  const [poa, setPoa] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
        throw new Error(errorData.error || 'Failed to verify POA');
      }

      const data = await response.json();
      setPoa(data);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBanner = () => {
    switch (poa.status) {
      case 'ACTIVE':
        return {
          icon: CheckCircleIcon,
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          textColor: 'text-green-800',
          title: 'This Power of Attorney is ACTIVE.',
          description: 'This document is valid and can be used by the agent.',
        };
      case 'REVOKED':
        return {
          icon: XCircleIcon,
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          textColor: 'text-red-800',
          title: 'This Power of Attorney has been REVOKED.',
          description: 'This document is no longer valid and cannot be used.',
        };
      case 'EXPIRED':
        return {
          icon: ExclamationTriangleIcon,
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          textColor: 'text-yellow-800',
          title: 'This Power of Attorney is EXPIRED.',
          description: 'This document has expired and is no longer valid.',
        };
      case 'DRAFT':
        return {
          icon: ExclamationTriangleIcon,
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          textColor: 'text-gray-800',
          title: 'This Power of Attorney is a DRAFT and not valid.',
          description: 'This document has not been signed and is not yet valid.',
        };
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Verifying Power of Attorney...</p>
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
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Verification Failed</h1>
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

  const statusBanner = getStatusBanner();
  const StatusIcon = statusBanner?.icon || ExclamationTriangleIcon;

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
          {/* Status Banner */}
          {statusBanner && (
            <div className={`${statusBanner.bgColor} ${statusBanner.borderColor} border rounded-lg p-4 mb-6`}>
              <div className="flex items-center">
                <StatusIcon className={`h-6 w-6 ${statusBanner.textColor} mr-3`} />
                <div>
                  <h2 className={`font-semibold ${statusBanner.textColor}`}>
                    {statusBanner.title}
                  </h2>
                  <p className={`text-sm ${statusBanner.textColor} opacity-90`}>
                    {statusBanner.description}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Power of Attorney Verification</h1>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(poa.status)}`}>
              {getStatusText(poa.status)}
            </span>
          </div>

          {/* Document Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-3">Principal</h3>
              <p className="text-sm text-gray-600">{poa.principalPersonnummer}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-3">Agent</h3>
              <p className="text-sm text-gray-900">{poa.agentFullName}</p>
              <p className="text-sm text-gray-600">{poa.agentPersonnummer}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-3">Valid From</h3>
              <p className="text-sm text-gray-600">{formatDate(poa.validFrom)}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-3">Valid To</h3>
              <p className="text-sm text-gray-600">
                {poa.validTo ? formatDate(poa.validTo) : 'No expiration'}
              </p>
            </div>
          </div>

          {/* Scope of Authority */}
          <div className="mb-8">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Scope of Authority</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="space-y-3">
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
                <div className="mt-4 p-3 bg-blue-50 rounded-md">
                  <p className="text-sm text-blue-800">{poa.scopeJson.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Document Hash */}
          {poa.docHash && (
            <div className="mb-8">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Document Hash</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm font-mono text-gray-600 break-all">{poa.docHash}</p>
                <p className="text-xs text-gray-500 mt-2">
                  This hash uniquely identifies this document and can be used to verify its authenticity.
                </p>
              </div>
            </div>
          )}

          {/* Event Timeline */}
          {poa.events && poa.events.length > 0 && (
            <div className="mb-8">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Event Timeline</h3>
              <div className="space-y-3">
                {poa.events.map((event: any, index: number) => (
                  <div key={index} className="flex items-start">
                    <div className="w-2 h-2 bg-primary-600 rounded-full mt-2 mr-3"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {event.type.replace(/_/g, ' ')}
                      </p>
                      <p className="text-xs text-gray-500">{formatDate(event.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="text-center">
            <Link href="/" className="btn-primary">
              Back to Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
