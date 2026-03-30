import { createContext, useContext, useState, useEffect } from 'react';

const DataContext = createContext();

export const DataProvider = ({ children }) => {
  const [analyzedData, setAnalyzedData] = useState(null);
  const [inventoryData, setInventoryData] = useState([]);
  const [customerData, setCustomerData] = useState([]);
  const [salesData, setSalesData] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem('optivio_uploaded_data');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setAnalyzedData(data);
        if (data.inventory) setInventoryData(data.inventory);
        if (data.customers) setCustomerData(data.customers);
        if (data.sales) setSalesData(data.sales);
      } catch (e) {
        console.error("Failed to parse saved data", e);
      }
    }
  }, []);

  const updateAllData = (dashboardData, inventory, customers, sales) => {
    // Keep everything as objects for fast access
    const fullData = { 
      ...dashboardData, 
      inventory, 
      customers, 
      sales 
    };
    try {
      localStorage.setItem('optivio_uploaded_data', JSON.stringify(fullData));
    } catch (e) {
      console.warn('LocalStorage Quota exceeded. Data in current session only.');
    }
    setAnalyzedData(fullData);
    setInventoryData(inventory);
    setCustomerData(customers);
    setSalesData(sales);
  };

  const clearData = () => {
    localStorage.removeItem('optivio_uploaded_data');
    setAnalyzedData(null);
    setInventoryData([]);
    setCustomerData([]);
    setSalesData([]);
  };

  return (
    <DataContext.Provider value={{ 
      analyzedData, 
      inventoryData, 
      customerData, 
      salesData, 
      updateAllData, 
      clearData 
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext);
