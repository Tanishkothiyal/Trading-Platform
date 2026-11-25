import React from 'react';
import Hero from './Hero';
import Leftimage from './Leftimage';
import Rightimage from './Rightimage';
import Universe from './Universe';
import Navbar from '../Navbar';
import Footer from '../Footer';


function ProductPage() {
    return ( 
        <>
            <Hero />
            <Leftimage  
                imageURL="images/kite.png" 
                heading="Kite" 
                paraDesc="Our ultra-fast flagship trading platform with streaming market data, advanced charts, an elegant UI, and more. Enjoy the Kite experience seamlessly on your Android and iOS devices." 
                tryDemo="" 
                learnMore="" 
                googlePlay="" 
                appStore=""
             />

            <Rightimage  
                heading="Console" 
                paraDesc="The central dashboard for your Zerodha account. Gain insights into your trades and investments with in-depth reports and visualisations."  
                RightMore=""  
                imageURL="images/console.png" 
            />

            <Leftimage  
                imageURL="images/coin.png" 
                heading="Coin" 
                paraDesc="Buy direct mutual funds online, commission-free, delivered directly to your Demat account. Enjoy the investment experience on your Android and iOS devices." 
                tryDemo="" 
                learnMore="" 
                googlePlay="" 
                appStore=""
             />

            <Rightimage 
                heading="Kite Connect API" 
                paraDesc="Build powerful trading platforms and experiences with our super simple HTTP/JSON APIs. If you are a startup, build your investment app and showcase it to our clientbase."  
                RightMore=""  
                imageURL="images/kiteconnect.png"
            />

             <Leftimage  
                imageURL="images/varsity.png" 
                heading="Varsity mobile" 
                paraDesc="An easy to grasp, collection of stock market lessons with in-depth coverage and illustrations. Content is broken down into bite-size cards to help you learn on the go." 
                tryDemo="" 
                learnMore="" 
                googlePlay="" 
                appStore=""
             />

             <p className="mt-4 text-center fs-5 " style={{color:"#424242"}}>Want to know more about our technology stack? Check out the <a href="#">Zerodha.tech</a> blog.</p>
            <Universe />


        </>
     );
}

export default ProductPage;