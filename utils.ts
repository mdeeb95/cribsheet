import { PaymentDetails, AmortizationPoint } from './types';

export const estimateMaintenance = (price: number): number => {
  return (price * 0.01) / 12;
};

export const estimateUtilities = (price: number): number => {
  return 150 + (price / 5000);
};

export const calculateMortgage = (
  price: number,
  downPaymentPercent: number,
  interestRate: number,
  loanTermYears: number,
  hoaMonthly: number,
  taxRatePercent: number,
  monthlyMaintenance: number,
  monthlyUtilities: number,
  insuranceYearlyRate: number = 0.0035 // ~0.35% of home value default
): { details: PaymentDetails; amortization: AmortizationPoint[] } => {
  const downPayment = price * (downPaymentPercent / 100);
  const loanAmount = price - downPayment;
  const monthlyRate = interestRate / 100 / 12;
  const numberOfPayments = loanTermYears * 12;

  // Principal & Interest
  const monthlyPrincipalInterest =
    loanAmount > 0
      ? (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) /
        (Math.pow(1 + monthlyRate, numberOfPayments) - 1)
      : 0;

  // Escrow & Extras
  const monthlyTax = (price * (taxRatePercent / 100)) / 12;
  const monthlyInsurance = (price * insuranceYearlyRate) / 12;
  
  // PMI: Approx 0.5% - 1% of loan amount annually if LTV > 80%
  // We'll use 0.8% as a "safe" estimate for the user
  const monthlyPMI = downPaymentPercent < 20 ? (loanAmount * 0.008) / 12 : 0;
  
  const totalMonthly =
    monthlyPrincipalInterest +
    monthlyTax +
    monthlyInsurance +
    monthlyPMI +
    hoaMonthly +
    monthlyMaintenance +
    monthlyUtilities;

  // Amortization & Totals
  let balance = loanAmount;
  let totalInterest = 0;
  const amortization: AmortizationPoint[] = [];
  let yearlyInterest = 0;
  let yearlyPrincipal = 0;

  for (let m = 1; m <= numberOfPayments; m++) {
    const interestPayment = balance * monthlyRate;
    const principalPayment = monthlyPrincipalInterest - interestPayment;
    
    balance -= principalPayment;
    if (balance < 0) balance = 0;
    
    totalInterest += interestPayment;
    yearlyInterest += interestPayment;
    yearlyPrincipal += principalPayment;

    if (m % 12 === 0 || m === numberOfPayments) {
      amortization.push({
        year: m / 12,
        balance: Math.round(balance),
        interestPaid: Math.round(yearlyInterest),
        principalPaid: Math.round(yearlyPrincipal),
      });
      yearlyInterest = 0;
      yearlyPrincipal = 0;
    }
  }

  // Cost of ownership totals
  const totalPayments5Years = totalMonthly * 60;
  const totalPayments30Years = totalMonthly * 360; 

  return {
    details: {
      monthlyPrincipalInterest,
      monthlyTax,
      monthlyInsurance,
      monthlyPMI,
      monthlyHOA: hoaMonthly,
      monthlyMaintenance,
      monthlyUtilities,
      totalMonthly,
      totalInterestLife: totalInterest,
      totalCost5Years: totalPayments5Years + downPayment, 
      totalCost30Years: totalPayments30Years + downPayment, 
      salaryNeeded: (totalMonthly * 12) / 0.28, // 28% rule
      loanAmount
    },
    amortization,
  };
};

export const formatCurrency = (val: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(val);
};

export const formatCompactCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: "compact",
      maximumFractionDigits: 1
    }).format(val);
  };