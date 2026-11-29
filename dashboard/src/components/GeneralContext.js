import React, { useState } from "react";

const GeneralContext = React.createContext({
  openOrderWindow: () => {},
  closeOrderWindow: () => {},
  orderWindow: null,
  refreshKey: 0,
  refreshPortfolio: () => {},
});

export const GeneralContextProvider = ({ children }) => {
  const [orderWindow, setOrderWindow] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const openOrderWindow = (symbol, mode, price) => {
    setOrderWindow({ symbol, mode, price });
  };

  const closeOrderWindow = () => {
    setOrderWindow(null);
  };

  // Pages watch refreshKey and reload after a successful order.
  const refreshPortfolio = () => {
    setRefreshKey((current) => current + 1);
  };

  return (
    <GeneralContext.Provider
      value={{
        openOrderWindow,
        closeOrderWindow,
        orderWindow,
        refreshKey,
        refreshPortfolio,
      }}
    >
      {children}
    </GeneralContext.Provider>
  );
};

export default GeneralContext;
