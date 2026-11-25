import React from 'react';

function Hero() {
    return ( 
        <div className='container p-5 mb-5'>
            <div className='row text-center'>
                <img src='images/homeHero.png' alt='HeroImage' className='mb-5'></img>
                <h1 className='mt-5'>Invest in everything</h1>
                <p>Online platform to invest in stocks, derivatives, mutual funds, and more</p>
                <button className='btn btn-primary p-2' style={{width:"15%" , margin:"0 auto"}}>Signup Now</button>
            </div>
        </div>
     );
}

export default Hero;