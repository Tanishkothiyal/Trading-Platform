import React from 'react';


function TableThird() {
    return (
        <div className="container p-5">
            <h3 className="mt-5 mb-4" style={{ color: "#424242" }}>Demat AMC (Annual Maintenance Charge)</h3>
            <p className="" style={{ borderLeft: "4px solid #387ed1", background: "#f6fafd", width: "150px", padding: "3px" }}>
                Free for first year*</p>

            <p className="mt-4">From second year onwards, for BSDA accounts:</p>

            <table class="table border table-striped ">
                <thead>
                    <tr>
                        <th scope="col">Value of holdings</th>
                        <th scope="col">AMC</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td scope="row">Up to ₹4 lakh</td>
                        <td>free</td>
                    </tr>
                    <tr>
                        <td scope="row">₹4 lakh – ₹10 lakh</td>
                        <td>₹100 per year + 18% GST, charged quarterly</td>
                    </tr>
                    <tr>
                        <td scope="row">Above ₹10 lakh</td>
                        <td>₹300 per year + 18% GST, charged quarterly</td>
                    </tr>
                </tbody>
            </table>

            <p>For a non-BSDA account, AMC is ₹300 per year + 18% GST, regardless of holdings value, charged quarterly.</p>
            <p className="fs-8">To learn more about BSDA, <a href="">click here</a>. To learn more about AMC, <a href="">click here</a>.</p>
            <p className="fs-8">*Resident individual accounts only.</p>
        </div>
    );
}

export default TableThird;