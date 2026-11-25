import React from 'react';


function Education() {
    return ( 
        <div className='container p-5'>

            <div className='row'>

                <div className='col-6'>
                    <img src='images/education.svg' style={{width:"70%"}} />
                </div>

                <div className='col-6 p-5'>
                    <h1 className='fs-3 mb-5'> Free and open market education</h1>
                    <p>Varsity, the largest online stock market education book in the world covering everything from the basis to advanced trading.</p>
                    <a href='' style={{textDecoration:"none"} } >Versity <i class="fa fa-long-arrow-right" aria-hideen="true"></i></a>

                    <p className='mt-5'>TradingQ&A, the most active trading and investment community in India or all your market related queries</p>
                    <a href='' style={{textDecoration:"none"}}>TradingQ&A <i class="fa fa-long-arrow-right" aria-hideen="true"></i></a>

                </div>
            </div>
        </div>
     );
}

export default Education;