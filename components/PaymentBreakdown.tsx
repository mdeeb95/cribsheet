import React, { useState, useMemo, useEffect } from 'react';
import { calculateMortgage, formatCurrency, formatCompactCurrency, estimateMaintenance, estimateUtilities } from '../utils';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import { MockProperty } from '../types';

const CHART_COLORS = ['#4ade80', '#22c55e', '#16a34a', '#15803d', '#14532d'];
const BURN_COLORS = ['#ef4444', '#dc2626', '#b91c1c', '#991b1b'];

interface PaymentBreakdownProps {
  initialProperty?: MockProperty | null;
}

const PaymentBreakdown: React.FC<PaymentBreakdownProps> = ({ initialProperty }) => {
  const [price, setPrice] = useState<string | number>(initialProperty?.price || 450000);
  const [downPercent, setDownPercent] = useState<string | number>(20);
  const [rate, setRate] = useState<string | number>(7.0);
  const [term, setTerm] = useState<string | number>(30);
  const [hoa, setHoa] = useState<string | number>(initialProperty?.hoa || 0);
  const [taxRate, setTaxRate] = useState<string | number>(initialProperty?.taxRate || 1.1);
  
  const [useEstimates, setUseEstimates] = useState(true);
  const [maintenance, setMaintenance] = useState<string | number>(0);
  const [utilities, setUtilities] = useState<string | number>(0);
  const [appreciationRate, setAppreciationRate] = useState<number>(3);

  useEffect(() => {
    if (initialProperty) {
      setPrice(initialProperty.price);
      setHoa(initialProperty.hoa);
      setTaxRate(initialProperty.taxRate);
    }
  }, [initialProperty]);

  useEffect(() => {
    if (useEstimates) {
      setMaintenance(Math.round(estimateMaintenance(Number(price))));
      setUtilities(Math.round(estimateUtilities(Number(price))));
    }
  }, [price, useEstimates]);

  const { details, amortization } = useMemo(() => {
    return calculateMortgage(
      Number(price), Number(downPercent), Number(rate), Number(term), 
      Number(hoa), Number(taxRate), Number(maintenance), Number(utilities)
    );
  }, [price, downPercent, rate, term, hoa, taxRate, maintenance, utilities]);

  // Calculations
  const numPrice = Number(price);
  const futureValue = numPrice * Math.pow(1 + (appreciationRate / 100), 5);
  const totalAppreciation = futureValue - numPrice;
  const buyingCosts = numPrice * 0.03;
  const sellingCosts = futureValue * 0.07;
  const year5Data = amortization[4] || { balance: 0, interestPaid: 0, principalPaid: 0 };
  const remainingLoanBalance = year5Data.balance;
  
  const totalInterestPaid5Years = amortization.slice(0, 5).reduce((acc, curr) => acc + curr.interestPaid, 0);
  const totalSunkOperating = (details.monthlyTax + details.monthlyInsurance + details.monthlyHOA + details.monthlyPMI + details.monthlyMaintenance + details.monthlyUtilities) * 60;
  const totalBurned = buyingCosts + sellingCosts + totalInterestPaid5Years + totalSunkOperating;
  const netOutcome = totalAppreciation - totalBurned;
  const checkInHand = futureValue - remainingLoanBalance - sellingCosts;
  const effectiveMonthlyCost = netOutcome < 0 ? Math.abs(netOutcome) / 60 : 0;

  const sunkExcludingSelling = buyingCosts + totalInterestPaid5Years + totalSunkOperating;
  const targetFV = (numPrice + sunkExcludingSelling) / 0.93;
  const breakevenRate = (Math.pow(targetFV / numPrice, 1/5) - 1) * 100;

  const pieData = [
    { name: 'Principal/Interest', value: details.monthlyPrincipalInterest },
    { name: 'Tax', value: details.monthlyTax },
    { name: 'Insurance', value: details.monthlyInsurance },
    ...(details.monthlyMaintenance > 0 ? [{ name: 'Maint', value: details.monthlyMaintenance }] : []),
    ...(details.monthlyUtilities > 0 ? [{ name: 'Utils', value: details.monthlyUtilities }] : []),
    ...(details.monthlyPMI > 0 ? [{ name: 'PMI', value: details.monthlyPMI }] : []),
    ...(details.monthlyHOA > 0 ? [{ name: 'HOA', value: details.monthlyHOA }] : [])
  ];

  const chartData = amortization.filter((_, i) => i % 2 === 0);

  // Custom Tooltip for Recharts to match theme
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-black border border-green-500 p-2 text-xs font-mono shadow-[0_0_10px_rgba(74,222,128,0.3)]">
          <p className="text-green-400 font-bold mb-1">{label}</p>
          {payload.map((entry: any, index: number) => (
             <p key={index} style={{ color: entry.color }}>
               {entry.name}: {formatCompactCurrency(entry.value)}
             </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 font-mono text-sm">
      
      {/* INPUTS CONSOLE */}
      <div className="lg:col-span-4 space-y-6">
        <div className="border border-green-800 bg-black p-4 relative">
             <div className="absolute top-0 left-0 bg-green-900 text-green-300 text-[10px] px-1">CONFIG.SYS</div>
             
             {initialProperty && (
                <div className="mb-6 p-2 border border-green-900 bg-green-900/10 text-xs">
                    <span className="text-green-600 block mb-1">TARGET_ASSET:</span>
                    <span className="text-green-400 font-bold">{initialProperty.address}</span>
                </div>
             )}

             <div className="space-y-4">
                 <div className="group">
                    <label className="block text-[10px] text-green-700 mb-1 group-hover:text-green-400 transition-colors">ACQUISITION_PRICE ($)</label>
                    <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} 
                        className="w-full bg-black border-b border-green-800 text-green-400 focus:border-green-400 focus:outline-none py-1 font-bold"
                    />
                 </div>
                 
                 <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className="block text-[10px] text-green-700 mb-1">DOWN_PAYMENT (%)</label>
                        <input type="number" value={downPercent} onChange={(e) => setDownPercent(e.target.value)} 
                            className="w-full bg-black border-b border-green-800 text-green-400 focus:border-green-400 focus:outline-none py-1"
                        />
                     </div>
                     <div>
                        <label className="block text-[10px] text-green-700 mb-1">INTEREST_RATE (%)</label>
                        <input type="number" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} 
                            className="w-full bg-black border-b border-green-800 text-green-400 focus:border-green-400 focus:outline-none py-1"
                        />
                     </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className="block text-[10px] text-green-700 mb-1">TAX_RATE (%)</label>
                        <input type="number" step="0.1" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} 
                            className="w-full bg-black border-b border-green-800 text-green-400 focus:border-green-400 focus:outline-none py-1"
                        />
                     </div>
                     <div>
                        <label className="block text-[10px] text-green-700 mb-1">HOA_MONTHLY ($)</label>
                        <input type="number" value={hoa} onChange={(e) => setHoa(e.target.value)} 
                            className="w-full bg-black border-b border-green-800 text-green-400 focus:border-green-400 focus:outline-none py-1"
                        />
                     </div>
                 </div>

                 {/* HIDDEN COSTS TOGGLE */}
                 <div className="pt-4 mt-4 border-t border-green-900 border-dashed">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-[10px] text-green-600">HIDDEN_COSTS_PROTOCOL</span>
                        <div className="flex items-center gap-2">
                            <input type="checkbox" checked={useEstimates} onChange={(e) => setUseEstimates(e.target.checked)} className="accent-green-500" />
                            <span className="text-[10px] text-green-800">AUTO_CALC</span>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <input type="number" disabled={useEstimates} value={maintenance} onChange={e => setMaintenance(e.target.value)} 
                            className={`bg-transparent border-b text-xs py-1 ${useEstimates ? 'border-green-900 text-green-800' : 'border-green-600 text-green-400'}`} placeholder="MAINT"
                        />
                        <input type="number" disabled={useEstimates} value={utilities} onChange={e => setUtilities(e.target.value)} 
                            className={`bg-transparent border-b text-xs py-1 ${useEstimates ? 'border-green-900 text-green-800' : 'border-green-600 text-green-400'}`} placeholder="UTILS"
                        />
                    </div>
                 </div>
             </div>
             
             <div className="mt-6 p-2 bg-green-500 text-black">
                 <p className="text-[10px] font-bold uppercase">REQUIRED_INCOME_THRESHOLD (28%)</p>
                 <p className="text-xl font-black">{formatCurrency(details.salaryNeeded)}/YR</p>
             </div>
        </div>
      </div>

      {/* OUTPUT CONSOLE */}
      <div className="lg:col-span-8 space-y-6">
        
        {/* BIG STATS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-green-600 bg-black p-4 shadow-[0_0_15px_rgba(74,222,128,0.1)]">
                <p className="text-[10px] text-green-600 mb-1">MONTHLY_BURN_RATE</p>
                <p className="text-4xl md:text-5xl font-black text-green-400 glow-text">{formatCurrency(details.totalMonthly)}</p>
                <p className="text-[10px] text-green-800 mt-2">INCLUDES_ESCROW_AND_OPEX</p>
            </div>
            <div className="border border-red-900/50 bg-black p-4 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-1">
                    <span className="w-2 h-2 bg-red-600 rounded-full inline-block animate-pulse"></span>
                </div>
                <p className="text-[10px] text-red-700 mb-1">TOTAL_INTEREST_LIABILITY</p>
                <p className="text-3xl font-black text-red-600">{formatCurrency(details.totalInterestLife)}</p>
                <p className="text-[10px] text-red-900 mt-2">BANK_PROFIT_MARGIN</p>
            </div>
        </div>

        {/* CHARTS ROW */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-green-900 bg-black p-4">
                <p className="text-[10px] text-green-700 mb-4 border-b border-green-900 pb-1">DISTRIBUTION_MATRIX</p>
                <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={2} dataKey="value" stroke="none">
                                {pieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip content={<CustomTooltip />} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
            
            <div className="border border-green-900 bg-black p-4">
                 <p className="text-[10px] text-green-700 mb-4 border-b border-green-900 pb-1">AMORTIZATION_CURVE</p>
                 <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData}>
                            <CartesianGrid stroke="#14532d" strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="year" stroke="#15803d" fontSize={10} tickLine={false} axisLine={false} />
                            <YAxis stroke="#15803d" fontSize={10} tickFormatter={(val) => `${val/1000}k`} tickLine={false} axisLine={false} />
                            <Tooltip content={<CustomTooltip />} />
                            <Line type="step" dataKey="balance" stroke="#4ade80" strokeWidth={2} dot={false} />
                            <Line type="step" dataKey="interestPaid" stroke="#dc2626" strokeWidth={2} dot={false} />
                        </LineChart>
                    </ResponsiveContainer>
                 </div>
            </div>
        </div>

        {/* REALITY CHECK TERMINAL */}
        <div className="border-2 border-green-500 bg-black p-6 relative">
             <div className="absolute -top-3 left-4 bg-black px-2 text-green-500 font-bold border border-green-500 text-xs">
                 SYSTEM_ALERT: 5_YEAR_PROJECTION
             </div>

             <div className="flex justify-between items-center mb-6">
                 <p className="text-xs text-green-700 max-w-md">
                     RUNNING SIMULATION: EXIT_STRATEGY_2030... <br/>
                     CALCULATING TRUE COST OF OWNERSHIP VS. EQUITY GAINS.
                 </p>
                 <div className="flex gap-1">
                     {[0, 2, 3, 5, 8].map(r => (
                         <button key={r} onClick={() => setAppreciationRate(r)}
                            className={`px-2 py-1 text-[10px] border ${appreciationRate === r ? 'bg-green-500 text-black border-green-500' : 'border-green-900 text-green-700 hover:border-green-500'}`}
                         >
                             {r}%_AGR
                         </button>
                     ))}
                 </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="font-mono text-xs space-y-2">
                     <div className="flex justify-between border-b border-green-900/50 pb-1">
                         <span className="text-green-600">PROJECTED_APPRECIATION</span>
                         <span className="text-green-400">+{formatCompactCurrency(totalAppreciation)}</span>
                     </div>
                     <div className="flex justify-between text-red-500/80">
                         <span>INTEREST_PAID</span>
                         <span>-{formatCompactCurrency(totalInterestPaid5Years)}</span>
                     </div>
                     <div className="flex justify-between text-red-500/80">
                         <span>TAX_INS_HOA_MAINT</span>
                         <span>-{formatCompactCurrency(totalSunkOperating)}</span>
                     </div>
                     <div className="flex justify-between text-red-500/80">
                         <span>TRANSACTION_FEES</span>
                         <span>-{formatCompactCurrency(buyingCosts + sellingCosts)}</span>
                     </div>
                     <div className="flex justify-between border-t border-green-500/50 pt-2 font-bold">
                         <span className="text-green-500">NET_PROFIT/LOSS</span>
                         <span className={netOutcome >= 0 ? "text-green-400" : "text-red-500"}>
                             {netOutcome >= 0 ? '+' : ''}{formatCompactCurrency(netOutcome)}
                         </span>
                     </div>
                 </div>

                 <div className="flex flex-col justify-center items-center text-center border border-green-900 bg-green-900/10 p-4">
                     <p className="text-[10px] text-green-600 mb-2">EFFECTIVE_MONTHLY_COST</p>
                     <p className="text-3xl font-black text-white mb-2">
                         {netOutcome >= 0 
                            ? <span className="text-green-400">PROFITABLE</span>
                            : formatCurrency(effectiveMonthlyCost)
                         }
                     </p>
                     <p className="text-[10px] text-green-800">
                         BREAKEVEN_RATE_REQ: <span className="text-green-400">{breakevenRate.toFixed(2)}%</span>
                     </p>
                 </div>
             </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentBreakdown;