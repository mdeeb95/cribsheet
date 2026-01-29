import React, { useState } from 'react';
import Layout from './components/Layout';
import PaymentBreakdown from './components/PaymentBreakdown';
import TaxExplainer from './components/TaxExplainer';
import HomeResearch from './components/HomeResearch';
import MapSearch from './components/MapSearch';
import { AppMode, MockProperty } from './types';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.MAP);
  const [selectedProperty, setSelectedProperty] = useState<MockProperty | null>(null);

  const handlePropertySelect = (property: MockProperty) => {
    setSelectedProperty(property);
    setMode(AppMode.PAYMENT);
  };

  return (
    <Layout currentMode={mode} setMode={setMode}>
      {mode === AppMode.MAP && <MapSearch onSelectProperty={handlePropertySelect} />}
      {mode === AppMode.PAYMENT && <PaymentBreakdown initialProperty={selectedProperty} />}
      {mode === AppMode.TAX && <TaxExplainer />}
      {mode === AppMode.RESEARCH && <HomeResearch />}
    </Layout>
  );
};

export default App;