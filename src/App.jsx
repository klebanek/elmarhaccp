import React from 'react';
import Layout from './components/Layout/Layout';
import { AppProvider } from './hooks/useAppStore';

function App() {
  return (
    <AppProvider>
      <Layout />
    </AppProvider>
  );
}

export default App;
