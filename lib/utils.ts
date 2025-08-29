import { z } from 'zod';
import { format, parseISO } from 'date-fns';
import { sv } from 'date-fns/locale';
import crypto from 'crypto';

// Swedish Personal Identity Number validation
export const personnummerSchema = z
  .string()
  .regex(/^\d{8}-\d{4}$|^\d{10}$|^\d{12}$/, 'Invalid format. Use YYYYMMDD-XXXX or YYYYMMDDXXXX')
  .transform((val) => {
    // Normalize to YYYYMMDD-XXXX format
    const cleaned = val.replace(/[-\s]/g, '');
    if (cleaned.length === 10) {
      return `${cleaned.slice(0, 8)}-${cleaned.slice(8)}`;
    } else if (cleaned.length === 12) {
      return `${cleaned.slice(2, 10)}-${cleaned.slice(10)}`;
    }
    return val;
  })
  .refine((val) => {
    // Basic checksum validation (simplified for MVP)
    const parts = val.split('-');
    if (parts.length !== 2) return false;
    
    const datePart = parts[0];
    const lastFour = parts[1];
    
    // Check if date is valid
    const year = parseInt(datePart.slice(0, 4));
    const month = parseInt(datePart.slice(4, 6));
    const day = parseInt(datePart.slice(6, 8));
    
    if (year < 1900 || year > 2100) return false;
    if (month < 1 || month > 12) return false;
    if (day < 1 || day > 31) return false;
    
    return true;
  }, 'Invalid personnummer');

// Mask personnummer for public display
export function maskPersonnummer(personnummer: string): string {
  const parts = personnummer.split('-');
  if (parts.length !== 2) return personnummer;
  
  const datePart = parts[0];
  const lastFour = parts[1];
  
  return `${datePart}-****`;
}

// Generate random token
export function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

// Generate document hash
export function generateDocHash(poa: any): string {
  const content = {
    principalPersonnummer: poa.principalPersonnummer,
    agentPersonnummer: poa.agentPersonnummer,
    agentFullName: poa.agentFullName,
    scopeJson: poa.scopeJson,
    validFrom: poa.validFrom,
    validTo: poa.validTo,
  };
  
  return crypto
    .createHash('sha256')
    .update(JSON.stringify(content, Object.keys(content).sort()))
    .digest('hex');
}

// Format date for display
export function formatDate(date: Date | string, formatStr: string = 'PPP'): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, formatStr, { locale: sv });
}

// Format date for input fields
export function formatDateForInput(date: Date | string): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'yyyy-MM-dd');
}

// Get status badge color
export function getStatusColor(status: string): string {
  switch (status) {
    case 'ACTIVE':
      return 'bg-green-100 text-green-800';
    case 'DRAFT':
      return 'bg-gray-100 text-gray-800';
    case 'REVOKED':
      return 'bg-red-100 text-red-800';
    case 'EXPIRED':
      return 'bg-yellow-100 text-yellow-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

// Get status display text
export function getStatusText(status: string): string {
  switch (status) {
    case 'ACTIVE':
      return 'Active';
    case 'DRAFT':
      return 'Draft';
    case 'REVOKED':
      return 'Revoked';
    case 'EXPIRED':
      return 'Expired';
    default:
      return status;
  }
}

// Check if POA is expired
export function isExpired(poa: any): boolean {
  if (!poa.validTo) return false;
  return new Date() > new Date(poa.validTo);
}

// Validate scope data
export const scopeSchema = z.object({
  actions: z.array(z.object({
    key: z.string(),
    label: z.string(),
    enabled: z.boolean(),
    cap_sek: z.number().optional(),
  })),
  notes: z.string().optional(),
});

// Create POA validation schema
export const createPOASchema = z.object({
  principalPersonnummer: personnummerSchema,
  agentPersonnummer: personnummerSchema,
  agentFullName: z.string().min(1, 'Agent full name is required'),
  scopeJson: scopeSchema,
  validFrom: z.string().min(1, 'Valid from date is required'),
  validTo: z.string().optional(),
});
