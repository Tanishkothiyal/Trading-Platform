import React from 'react';

function Brokerage() {
    return ( 
        <div className="container mt-5 p-5">
            <div className="row align-items-center">
                <div className="col-4">
                    <img src="images/pricing0.svg"  className="d-block mx-auto" style={{width:"60%"}} />
                    <h2 className="text-center mt-2">Free equity delivery</h2>
                    <p className="text-center mt-2">All equity delivery investments (NSE, BSE), are absolutely free — ₹ 0 brokerage.</p>
                </div>
                <div className="col-4">
                    <img src="images/intradayTrades.svg"  className="d-block mx-auto" style={{width:"60%"}}/>
                    <h2 className="text-center mt-2">Intraday and F&O trades</h2>
                    <p className="text-center mt-2">Flat ₹ 20 or 0.03% (whichever is lower) per executed order on intraday trades across equity, currency, and commodity trades. Flat ₹20 on all option trades.</p>
                </div>
                <div className="col-4">
                    <img src="images/pricing0.svg"  className="d-block mx-auto" style={{width:"60%"}}/>
                    <h2 className="text-center mt-2">Free direct MF</h2>
                    <p className="text-center mt-2">All direct mutual fund investments are absolutely free — ₹ 0 commissions & DP charges.</p>
                </div>
            </div>
        </div>
     );
}

export default Brokerage;