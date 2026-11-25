import React from 'react';

function Universe() {
    return (
        <div className="container mt-5 p-5">
            <h3 className="text-center p-5">The Zerodha Universe</h3>
            <p className="text-center">Extend your trading and investment experience even further with our partner platforms</p>
            <div className="row align-items-center mt-4 p-5">

                <div className="col-4 p-3 justify-content-center">
                    <img src="images\zerodhaFundhouse.png" style={{ width: "50%" }} />
                    <p className="mt-2">Our asset management venture
                        that is creating simple and transparent index
                        funds to help you save for your goals.
                    </p>
                </div>

                <div className="col-4 p-3 justify-content-center">
                    <img src="images\sensibullLogo.svg" style={{ width: "50%" }} />
                    <p className="mt-2">Options trading platform that lets you
                        create strategies, analyze positions, and examine
                        data points like open interest, FII/DII, and more.
                    </p>
                </div>

                <div className="col-4 p-3 justify-content-center">
                    <img src="images\goldenpiLogo.png" style={{ width: "50%" }} />
                    <p className="mt-2 p-2">Investment research platform
                        that offers detailed insights on stocks,
                        sectors, supply chains, and more.
                    </p>
                </div>





                <div className="col-4 p-3 mt-4 justify-content-center">
                    <img src="images\streakLogo.png" style={{ width: "50%" }} />
                    <p className="mt-2">Systematic trading platform
                        that allows you to create and backtest
                        strategies without coding.
                    </p>
                </div>

                <div className="col-4 p-3 mt-4 justify-content-center">
                    <img src="images\smallcaseLogo.png" style={{ width: "50%" }} />
                    <p className="mt-2">Thematic investing platform
                        that helps you invest in diversified
                        baskets of stocks on ETFs.
                    </p>
                </div>

                <div className="col-4 p-3 mt-4 justify-content-center">
                    <img src="images\dittoLogo.png" style={{ width: "50%" }} />
                    <p className="mt-2">Personalized advice on life
                        and health insurance. No spam
                        and no mis-selling.
                        Sign up for free
                    </p>
                </div>


                 <button className=' btn btn-primary p-2 mt-5 ' style={{width:"15%" , margin:"0 auto"}}>Sign up for free</button>

            </div>

           
            
        </div>
    );
}

export default Universe;