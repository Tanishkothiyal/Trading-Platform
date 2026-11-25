import React from 'react';

function Hero() {
    return ( 
        <div className="container mb-5 border-bottom">
            <div className='row text-center mt-5 p-5'>
                <h1 className='fs-3'>Zerodha Products</h1>
                <h3 className='fs-5 mt-2 ' style={{color:"#424242"}}>Sleek, modern, and intuitive trading platforms</h3>
                <p className='mt-2'>Check out our <a href="">investment offerings <i class="fa fa-long-arrow-right" aria-hideen="true"></i></a> </p>
            </div>
        </div>
     );
}

export default Hero;