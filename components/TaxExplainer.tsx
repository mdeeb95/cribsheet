import React, { useState } from 'react';
import { formatCurrency } from '../utils';
import { askTaxQuestion } from '../services/geminiService';

const TaxExplainer: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'basics' | 'calculator' | 'ask'>('basics');
    const [status, setStatus] = useState<'single' | 'married'>('single');
    const [mortgageInterest, setMortgageInterest] = useState<number | string>(15000);
    const [stateTaxes, setStateTaxes] = useState<number | string>(8000);

    const [question, setQuestion] = useState('');
    const [answer, setAnswer] = useState('');
    const [loading, setLoading] = useState(false);

    const standardDeduction = status === 'single' ? 14600 : 29200;
    const saltLimit = 10000;
    const stateTaxesNum = Number(stateTaxes);
    const mortgageInterestNum = Number(mortgageInterest);
    const cappedSalt = Math.min(stateTaxesNum, saltLimit);
    const totalItemized = mortgageInterestNum + cappedSalt;
    const isItemizingBetter = totalItemized > standardDeduction;

    const handleAsk = async () => {
        if (!question.trim()) return;
        setLoading(true);
        const result = await askTaxQuestion(question);
        setAnswer(result);
        setLoading(false);
    }

    return (
        <div className="max-w-4xl mx-auto font-mono text-sm text-green-500">

            {/* MAN PAGE HEADER */}
            <div className="border-b border-green-800 pb-2 mb-6 flex justify-between items-end">
                <h2 className="text-xl font-bold text-green-400">MANUAL_PAGE: TAX_CODE_REF</h2>
                <div className="flex gap-2 text-xs">
                    {['basics', 'calculator', 'ask'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab as any)}
                            className={`px-3 py-1 uppercase border ${activeTab === tab ? 'bg-green-500 text-black border-green-500' : 'border-green-800 text-green-700 hover:text-green-500'}`}
                        >
                            [{tab}]
                        </button>
                    ))}
                </div>
            </div>

            {activeTab === 'basics' && (
                <div className="space-y-6">
                    <div className="border-l-2 border-green-800 pl-4">
                        <h3 className="text-green-400 font-bold mb-2 uppercase">1.0 PROPERTY_TAX_ALGORITHM</h3>
                        <p className="mb-2 text-green-600">TAX_BILL = ASSESSED_VALUE * MILL_RATE</p>
                        <div className="bg-green-900/20 p-2 text-xs border border-green-900/50 mb-2">
                            Example: $400,000 * 0.015 = $6,000/YR
                        </div>
                        <p className="text-red-500 text-xs">WARNING: ASSESSED_VALUE OFTEN RESETS UPON TRANSFER_OF_OWNERSHIP.</p>
                    </div>

                    <div className="border-l-2 border-green-800 pl-4">
                        <h3 className="text-green-400 font-bold mb-2 uppercase">2.0 CAPITAL_GAINS_EXEMPTION</h3>
                        <p className="mb-2 text-green-600">IF OWNERSHIP_DURATION &gt;= 2 YEARS:</p>
                        <ul className="list-disc list-inside text-green-700 pl-2">
                            <li>SINGLE_FILER: $250k PROFIT EXEMPT</li>
                            <li>JOINT_FILER: $500k PROFIT EXEMPT</li>
                        </ul>
                    </div>
                </div>
            )}

            {activeTab === 'calculator' && (
                <div className="border border-green-800 p-4 bg-black">
                    <h3 className="text-green-400 font-bold mb-4 uppercase">DEDUCTION_OPTIMIZER_V1</h3>

                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs text-green-700 mb-1">FILING_STATUS</label>
                                <div className="flex gap-2">
                                    <button onClick={() => setStatus('single')} className={`flex-1 py-1 border text-xs ${status === 'single' ? 'bg-green-900 border-green-500 text-green-300' : 'border-green-900 text-green-800'}`}>SINGLE</button>
                                    <button onClick={() => setStatus('married')} className={`flex-1 py-1 border text-xs ${status === 'married' ? 'bg-green-900 border-green-500 text-green-300' : 'border-green-900 text-green-800'}`}>MARRIED</button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs text-green-700 mb-1">MORTGAGE_INTEREST_PAID ($)</label>
                                <input type="number" value={mortgageInterest} onChange={e => setMortgageInterest(e.target.value)} className="w-full bg-black border-b border-green-800 text-green-400 focus:outline-none py-1" />
                            </div>
                            <div>
                                <label className="block text-xs text-green-700 mb-1">SALT_TAXES ($)</label>
                                <input type="number" value={stateTaxes} onChange={e => setStateTaxes(e.target.value)} className="w-full bg-black border-b border-green-800 text-green-400 focus:outline-none py-1" />
                            </div>
                        </div>

                        <div className="border border-green-900 bg-green-900/10 p-4 flex flex-col justify-center">
                            <div className="flex justify-between mb-2">
                                <span>STANDARD_DEDUCTION:</span>
                                <span className="text-green-300">{formatCurrency(standardDeduction)}</span>
                            </div>
                            <div className="flex justify-between mb-4 pb-2 border-b border-green-900">
                                <span>ITEMIZED_TOTAL:</span>
                                <span className="text-green-300">{formatCurrency(totalItemized)}</span>
                            </div>

                            <div className={`p-2 text-center border ${isItemizingBetter ? 'border-green-500 text-green-400' : 'border-yellow-700 text-yellow-600'}`}>
                                {isItemizingBetter ? "RECOMMENDATION: ITEMIZE" : "RECOMMENDATION: STANDARD"}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'ask' && (
                <div className="border border-green-800 p-4">
                    <p className="text-green-700 mb-4 text-xs">&gt; INIT_QUERY: ASK_TAX_AI</p>

                    <div className="flex gap-2 mb-6">
                        <span className="text-green-500 py-2">$</span>
                        <input
                            type="text"
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            placeholder="Enter tax query..."
                            className="flex-1 bg-black border-none text-green-400 focus:ring-0 outline-none py-2 font-mono"
                            onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
                        />
                        <button onClick={handleAsk} disabled={loading} className="text-green-900 bg-green-500 px-4 font-bold hover:bg-green-400 disabled:opacity-50">
                            EXEC
                        </button>
                    </div>

                    {loading && <p className="animate-pulse text-green-800">PROCESSING...</p>}

                    {answer && (
                        <div className="border-t border-green-900 pt-4 mt-4">
                            <p className="text-xs text-green-800 mb-2">RESPONSE_OUTPUT:</p>
                            <div className="text-green-300 whitespace-pre-line leading-relaxed">
                                {answer}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default TaxExplainer;