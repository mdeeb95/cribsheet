
export enum AppMode {
  MAP = 'map',
  PAYMENT = 'payment',
  TAX = 'tax',
  RESEARCH = 'research'
}

export interface MockProperty {
  id: string;
  address: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  hoa: number;
  taxRate: number;
  yearBuilt: number;
  image: string;
  coordinates: { x: number; y: number }; // Percentage 0-100 for the demo map
}

export interface PaymentDetails {
  monthlyPrincipalInterest: number;
  monthlyTax: number;
  monthlyInsurance: number;
  monthlyPMI: number;
  monthlyHOA: number;
  monthlyMaintenance: number;
  monthlyUtilities: number;
  totalMonthly: number;
  totalInterestLife: number;
  totalCost5Years: number;
  totalCost30Years: number;
  salaryNeeded: number;
  loanAmount: number;
}

export interface AmortizationPoint {
  year: number;
  balance: number;
  interestPaid: number;
  principalPaid: number;
}

export interface PropertyData {
  estimatedValue: string;
  lastSoldPrice?: string;
  lastSoldDate?: string;
  pricePerSqFt?: string;
  marketTrend: 'Up' | 'Down' | 'Flat' | 'Unknown';
  schoolRating: string;
  walkScore?: string;
  redFlags: string[];
  comparables: {
    address: string;
    soldPrice: string;
    soldDate: string;
    details: string; // beds/baths/sqft
  }[];
  summary: string;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}
