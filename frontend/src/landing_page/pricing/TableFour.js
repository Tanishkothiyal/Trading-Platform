import React from 'react';

function TableFour() {
    return (
        <div className="container p-5">
            <h4 style={{ color: "#424242" }}>Charges for optional value added services</h4  >

            <table class="table border table-striped mt-3">
                <thead>
                    <tr>
                        <th scope="col">Service</th>
                        <th scope="col">Billing Frequency</th>
                        <th scope="col">Charges</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td scope="row">Tickertape</td>
                        <td>Monthly / Quarterly / Annual</td>
                        <td>Free: 0 | Pro: 249/699/2399</td>
                    </tr>
                    <tr>
                        <td scope="row">Smallcase</td>
                        <td>Per transaction</td>
                        <td>Buy & Invest More: 100 | SIP: 10</td>
                    </tr>
                    <tr>
                        <td scope="row">Kite Connect</td>
                        <td>Monthly</td>
                        <td>Connect: 500 | Personal: Free</td>
                    </tr>
                </tbody>
            </table>
        </div>
    );
}

export default TableFour;