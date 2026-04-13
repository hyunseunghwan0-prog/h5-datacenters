import { useState } from 'react';
import Sidebar from './components/Layout/Sidebar';
import Dashboard from './pages/Dashboard';
import AssetDetail from './pages/AssetDetail';
import Reporting from './pages/Reporting';
import CapitalStructure from './pages/CapitalStructure';
import Pipeline from './pages/Pipeline';

export default function App() {
  const [page, setPage] = useState({ view: 'dashboard', assetId: null });

  const navigate = (view, assetId = null) => setPage({ view, assetId });

  const renderPage = () => {
    switch (page.view) {
      case 'dashboard':   return <Dashboard navigate={navigate} />;
      case 'asset':       return <AssetDetail assetId={page.assetId} navigate={navigate} />;
      case 'reporting':   return <Reporting />;
      case 'capital':     return <CapitalStructure />;
      case 'pipeline':    return <Pipeline />;
      default:            return <Dashboard navigate={navigate} />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f4f6f4' }}>
      <Sidebar current={page} navigate={navigate} />
      <main style={{ flex: 1, overflow: 'auto', minWidth: 0 }}>
        {renderPage()}
      </main>
    </div>
  );
}
