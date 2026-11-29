import React, { useContext } from "react";
import { Route, Routes } from "react-router-dom";

import Apps from "./Apps";
import Funds from "./Funds";
import Holdings from "./Holdings";
import OrderActionWindow from "./OrderActionWindow";
import Orders from "./Orders";
import Positions from "./Positions";
import Summary from "./Summary";
import WatchList from "./WatchList";
import GeneralContext, { GeneralContextProvider } from "./GeneralContext";

const DashboardShell = () => {
  const { orderWindow } = useContext(GeneralContext);

  return (
    <>
      <div className="dashboard-container">
        <WatchList />
        <div className="content">
          <Routes>
            <Route path="/" element={<Summary />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/holdings" element={<Holdings />} />
            <Route path="/positions" element={<Positions />} />
            <Route path="/funds" element={<Funds />} />
            <Route path="/apps" element={<Apps />} />
          </Routes>
        </div>
      </div>
      {orderWindow ? (
        <OrderActionWindow
          symbol={orderWindow.symbol}
          mode={orderWindow.mode}
          price={orderWindow.price}
        />
      ) : null}
    </>
  );
};

const Dashboard = () => (
  <GeneralContextProvider>
    <DashboardShell />
  </GeneralContextProvider>
);

export default Dashboard;
