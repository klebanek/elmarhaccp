import React, { createContext, useContext, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

const AppContext = createContext();

const initialData = {
  currentYear: 2026,
  tests: [] // { id, year, month, groupId, item, parameter, scheduledDate, resultValue, resultType, isCompliant, completed }
};

export const AppProvider = ({ children }) => {
  const [data, setData] = useState(() => {
    try {
      const stored = localStorage.getItem('listeriaTrackData');
      return stored ? JSON.parse(stored) : initialData;
    } catch (e) {
      return initialData;
    }
  });

  useEffect(() => {
    localStorage.setItem('listeriaTrackData', JSON.stringify(data));
  }, [data]);

  const setYear = (year) => {
    setData(prev => ({ ...prev, currentYear: year }));
  };

  const addTest = (testData) => {
    setData(prev => ({
      ...prev,
      tests: [...prev.tests, { ...testData, id: uuidv4() }]
    }));
  };

  const updateTest = (id, updates) => {
    setData(prev => ({
      ...prev,
      tests: prev.tests.map(test => test.id === id ? { ...test, ...updates } : test)
    }));
  };

  const deleteTest = (id) => {
    setData(prev => ({
      ...prev,
      tests: prev.tests.filter(test => test.id !== id)
    }));
  };

  const exportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `listeria_track_backup_${new Date().toISOString().slice(0, 10)}.json`);
    dlAnchorElem.click();
  };

  const importData = (importedData) => {
    try {
      if (importedData && importedData.tests && importedData.currentYear) {
        setData(importedData);
        alert('Dane zaimportowane pomyślnie.');
      } else {
        alert('Błędny format danych.');
      }
    } catch (e) {
      alert('Wystąpił błąd podczas importowania danych.');
    }
  };

  return (
    <AppContext.Provider value={{
      data,
      setYear,
      addTest,
      updateTest,
      deleteTest,
      exportData,
      importData
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppStore = () => useContext(AppContext);
