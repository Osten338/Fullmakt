'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { DocumentTextIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import { personnummerSchema, scopeSchema } from '@/lib/utils';

const defaultScopeActions = [
  { key: 'parcel_pickup', label: 'Pick up parcels', enabled: false },
  { key: 'talk_to_company', label: 'Communicate with [Company]', enabled: false },
  { key: 'read_only_access', label: 'Read-only account access', enabled: false },
  { key: 'payments_cap', label: 'Make payments up to cap', enabled: false, cap_sek: 5000 },
];

export default function CreatePOA() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<any>({});
  const [formData, setFormData] = useState({
    principalPersonnummer: '',
    agentPersonnummer: '',
    agentFullName: '',
    validFrom: '',
    validTo: '',
    scopeActions: defaultScopeActions,
    scopeNotes: '',
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev: any) => ({ ...prev, [field]: null }));
    }
  };

  const handleScopeActionChange = (index: number, field: string, value: any) => {
    const newActions = [...formData.scopeActions];
    newActions[index] = { ...newActions[index], [field]: value };
    setFormData(prev => ({ ...prev, scopeActions: newActions }));
  };

  const validateForm = () => {
    const newErrors: any = {};

    // Validate personnummer
    try {
      personnummerSchema.parse(formData.principalPersonnummer);
    } catch (error: any) {
      newErrors.principalPersonnummer = error.errors[0]?.message || 'Invalid personnummer';
    }

    try {
      personnummerSchema.parse(formData.agentPersonnummer);
    } catch (error: any) {
      newErrors.agentPersonnummer = error.errors[0]?.message || 'Invalid personnummer';
    }

    // Validate other fields
    if (!formData.agentFullName.trim()) {
      newErrors.agentFullName = 'Agent full name is required';
    }

    if (!formData.validFrom) {
      newErrors.validFrom = 'Valid from date is required';
    }

    // Validate scope
    const scopeData = {
      actions: formData.scopeActions,
      notes: formData.scopeNotes,
    };

    try {
      scopeSchema.parse(scopeData);
    } catch (error: any) {
      newErrors.scope = 'Invalid scope configuration';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const scopeJson = {
        actions: formData.scopeActions,
        notes: formData.scopeNotes,
      };

      const response = await fetch('/api/poa', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          principalPersonnummer: formData.principalPersonnummer,
          agentPersonnummer: formData.agentPersonnummer,
          agentFullName: formData.agentFullName,
          scopeJson,
          validFrom: formData.validFrom,
          validTo: formData.validTo || undefined,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create POA');
      }

      const poa = await response.json();
      router.push(`/poa/${poa.id}/sign`);
    } catch (error: any) {
      console.error('Error creating POA:', error);
      setErrors({ submit: error.message });
    } finally {
      setIsLoading(false);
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
        <div className="card">
          <div className="flex items-center mb-6">
            <DocumentTextIcon className="h-8 w-8 text-primary-600 mr-3" />
            <h1 className="text-2xl font-bold text-gray-900">Create Power of Attorney</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Principal Information */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Principal Information</h3>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label htmlFor="principalPersonnummer" className="block text-sm font-medium text-gray-700">
                    Principal Personnummer *
                  </label>
                  <input
                    type="text"
                    id="principalPersonnummer"
                    value={formData.principalPersonnummer}
                    onChange={(e) => handleInputChange('principalPersonnummer', e.target.value)}
                    placeholder="YYYYMMDD-XXXX"
                    className={`input-field ${errors.principalPersonnummer ? 'border-red-300' : ''}`}
                  />
                  {errors.principalPersonnummer && (
                    <p className="mt-1 text-sm text-red-600">{errors.principalPersonnummer}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Agent Information */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Agent Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="agentPersonnummer" className="block text-sm font-medium text-gray-700">
                    Agent Personnummer *
                  </label>
                  <input
                    type="text"
                    id="agentPersonnummer"
                    value={formData.agentPersonnummer}
                    onChange={(e) => handleInputChange('agentPersonnummer', e.target.value)}
                    placeholder="YYYYMMDD-XXXX"
                    className={`input-field ${errors.agentPersonnummer ? 'border-red-300' : ''}`}
                  />
                  {errors.agentPersonnummer && (
                    <p className="mt-1 text-sm text-red-600">{errors.agentPersonnummer}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="agentFullName" className="block text-sm font-medium text-gray-700">
                    Agent Full Name *
                  </label>
                  <input
                    type="text"
                    id="agentFullName"
                    value={formData.agentFullName}
                    onChange={(e) => handleInputChange('agentFullName', e.target.value)}
                    placeholder="Full name"
                    className={`input-field ${errors.agentFullName ? 'border-red-300' : ''}`}
                  />
                  {errors.agentFullName && (
                    <p className="mt-1 text-sm text-red-600">{errors.agentFullName}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Validity Period */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Validity Period</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="validFrom" className="block text-sm font-medium text-gray-700">
                    Valid From *
                  </label>
                  <input
                    type="date"
                    id="validFrom"
                    value={formData.validFrom}
                    onChange={(e) => handleInputChange('validFrom', e.target.value)}
                    className={`input-field ${errors.validFrom ? 'border-red-300' : ''}`}
                  />
                  {errors.validFrom && (
                    <p className="mt-1 text-sm text-red-600">{errors.validFrom}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="validTo" className="block text-sm font-medium text-gray-700">
                    Valid To (Optional)
                  </label>
                  <input
                    type="date"
                    id="validTo"
                    value={formData.validTo}
                    onChange={(e) => handleInputChange('validTo', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>
            </div>

            {/* Scope */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Scope of Authority</h3>
              <div className="space-y-4">
                {formData.scopeActions.map((action, index) => (
                  <div key={action.key} className="flex items-center space-x-4 p-4 border rounded-lg">
                    <input
                      type="checkbox"
                      id={action.key}
                      checked={action.enabled}
                      onChange={(e) => handleScopeActionChange(index, 'enabled', e.target.checked)}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                    <div className="flex-1">
                      <label htmlFor={action.key} className="text-sm font-medium text-gray-700">
                        {action.label}
                      </label>
                      {action.key === 'payments_cap' && action.enabled && (
                        <div className="mt-2">
                          <input
                            type="number"
                            value={action.cap_sek || 5000}
                            onChange={(e) => handleScopeActionChange(index, 'cap_sek', parseInt(e.target.value))}
                            placeholder="Amount in SEK"
                            className="input-field w-32"
                          />
                          <span className="ml-2 text-sm text-gray-500">SEK</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                <div>
                  <label htmlFor="scopeNotes" className="block text-sm font-medium text-gray-700">
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    id="scopeNotes"
                    value={formData.scopeNotes}
                    onChange={(e) => handleInputChange('scopeNotes', e.target.value)}
                    rows={3}
                    placeholder="Any additional notes or restrictions..."
                    className="input-field"
                  />
                </div>
              </div>
            </div>

            {errors.submit && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <p className="text-sm text-red-600">{errors.submit}</p>
              </div>
            )}

            <div className="flex justify-end space-x-4">
              <Link href="/" className="btn-secondary">
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary disabled:opacity-50"
              >
                {isLoading ? 'Creating...' : 'Create Draft'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
