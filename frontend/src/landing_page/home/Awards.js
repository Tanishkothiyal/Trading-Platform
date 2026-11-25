import React from 'react';

function Awards() {
    return ( 
        <div className='container mt-5'>
            <div className='row'>
                <div className='col-6'>
                    <img src='images/largestBroker.svg' />
                </div>
                <div className='col-6 mt-3'>
                    <h1>
                        Largest stock broker in India
                    </h1>
                    <p>2+ million Zerodha clients contributes to over 15% of all retail order volumes in India daily by trading and investing in:</p>

                    <div className='row mt-5 mb-3'>
                        <div className='col-6'>
                            <ul>
                                <li><p>Future and Options</p></li>
                                <li><p>Commodity derivatives</p></li>
                                <li><p>Currency derivatives</p></li>
                            </ul>
                        </div>

                        <div className='col-6'>
                            <ul>
                                <li><p>Stocks & IPOs</p></li>
                                <li><p>Direct mutual funds</p></li>
                                <li><p>Bonds and Govt. Securities</p></li>
                            </ul>
                        </div>
                    </div>
                    <img src='images\pressLogos.png'  style={{width:"90%"}} />
                </div>
            </div>
            

        </div>
    );
}

export default Awards;