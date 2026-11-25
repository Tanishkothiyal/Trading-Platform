import React from 'react';


function TableTop() {
    return (
        <div className="container p-5">
            <ul className="nav nav-tabs">
                <li className="nav-item">
                    <a className="nav-link active" aria-current="page" href="#">Equity</a>
                </li>
                <li className="nav-item">
                    <a className="nav-link" href="#">Currency</a>
                </li>
                <li className="nav-item">
                    <a className="nav-link" href="#">Commodity</a>
                </li>
                <li className="nav-item">
                    <a className="nav-link" href="#">US Equity</a>
                </li>
            </ul>

            <table class="table table-striped mt-3 border ">
                <thead>
                    <tr>
                        <th scope="col"></th>
                        <th scope="col">Equity delivery</th>
                        <th scope="col">Equity intraday</th>
                        <th scope="col">F&O - Futures</th>
                        <th scope="col">F&O - Options</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td scope="row">Brokerage</td>
                        <td>Zero Brokerage</td>
                        <td>0.03% or Rs. 20/executed <br />order whichever is lower</td>
                        <td>0.03% or Rs. 20/executed <br />order whichever is lower</td>
                        <td>Flat Rs. 20 per executed order</td>
                    </tr>
                    <tr>
                        <td >STT/CTT</td>
                        <td>0.1% on buy & sell</td>
                        <td>0.025% on the sell side</td>
                        <td>0.05% on the sell side</td>
                        <td>
                            <ul>
                                <li>0.15% of the intrinsic value on options that are bought and exercised</li>
                                <li>0.15% on sell side (on premium)</li>
                            </ul>
                        </td>
                    </tr>
                    <tr>
                        <td >Transaction <br />charges</td>
                        <td>NSE: 0.00307% <br />BSE: 0.00375%</td>
                        <td>NSE: 0.00307% <br />BSE: 0.00375%</td>
                        <td>NSE: 0.00183% <br />BSE: 0</td>
                        <td>NSE: 0.03553% (on premium) <br />BSE: 0.0325% (on premium)</td>
                    </tr>
                    <tr>
                        <td >GST</td>
                        <td >18% on (brokerage + SEBI <br />charges + transaction <br />charges)</td>
                        <td>18% on (brokerage + SEBI <br />charges + transaction <br />charges)</td>
                        <td>18% on (brokerage + SEBI <br />charges + transaction <br />charges)</td>
                        <td>18% on (brokerage + SEBI <br />charges + transaction charges)</td>
                    </tr>
                    <tr>
                        <td>SEBI charges</td>
                        <td>₹10 / crore</td>
                        <td>₹10 / crore</td>
                        <td>₹10 / crore</td>
                        <td>₹10 / crore</td>

                    </tr>
                    <tr>
                        <td >Stamp charges</td>
                        <td>0.015% or ₹1500 / crore on buy side</td>
                        <td>0.003% or ₹300 / crore on buy side</td>
                        <td>0.002% or ₹200 / crore on buy side</td>
                        <td>0.003% or ₹300 / crore on buy side</td>
                    </tr>
                </tbody>
            </table>

            <p className="text-center fs-3"><a href="">Calculate your costs upfront</a> using our brokerage calculator</p>

        </div>
    );
}

export default TableTop;