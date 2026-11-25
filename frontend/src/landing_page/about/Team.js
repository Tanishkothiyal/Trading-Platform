import React from 'react';
import {Link} from 'react-router-dom';


function Team() {
    return ( 
        <div className='container '>
            <div className='row mb-5'>
                <h2 className=' text-center' style={{fontSize:"1.5rem",color:"#424242"}}>People</h2>
            </div>

            <div className='row  p-3  ' style={{lineHeight:"1.5" , fontSize:"1.2em"}}>
                <div className='col-6 mt-3 p-2 text-center'>
                    <img src="images/nithinKamath.jpg" style={{borderRadius:"100%" , width:"50%"}}/>
                    <p className='mt-3'>Nithin Kamath</p>
                    <p className='fs-6 text-muted'>Founder, CEO </p>
                </div>

                <div className='col-6  p-2' style={{fonSize:"1em"}}>
                    <p>Nithin bootstrapped and founded Zerodha in 2010 to overcome the hurdles he faced during his decade long stint as a trader. Today, Zerodha has changed the landscape of the Indian broking industry.</p>

                    <p>He is a member of the SEBI Secondary Market Advisory Committee (SMAC) and the Market Data Advisory Committee (MDAC).</p>

                    <p>Playing basketball is his zen.</p>
                    <p>Connect on <Link to="/">Homepage</Link> / <a href="#">TradingQnA</a> / <a href="#">Twitter</a></p>
                </div>
            </div>
        </div>
     );
}

export default Team;