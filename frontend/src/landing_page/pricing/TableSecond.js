import React from 'react';


function TableSecond() {
    return (
        <div className="container mt-5 p-5">
            <h3 className="mb-4" style={{color:"#424242"}}>Charges for account opening</h3>


            <table class="table border mt-3   table-striped  w-70 mx-auto" style={{width:"300"}}>
                <thead>
                    <tr>
                        <td scope="col">Type of account</td>
                        <td scope="col">Charges</td>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td scope="row">Individual account</td>
                        <td><span>Free</span></td>
                        
                    </tr>
                    <tr>
                        <td scope="row">Minor account</td>
                        <td><span>Free</span></td>
                    </tr>
                    <tr>
                        <td scope="row">NRI account</td>
                        <td>₹ 500</td>
                    </tr>
                    <tr>
                        <td scope="row">HUF account</td>
                        <td>free (online) / ₹ 500 (offline)</td>
                    </tr>
                    <tr>
                        <td scope="row">NRI account</td>
                        <td>₹ 500</td>
                    </tr>
                </tbody>
            </table>
        </div>
    );
}

export default TableSecond;