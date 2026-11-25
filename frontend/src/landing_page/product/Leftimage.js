import React from 'react';

function Leftimage({imageURL,heading,paraDesc,tryDemo,learnMore,googlePlay,appStore}) {
    return ( 
        <div className='container '>
            <div className='row mt-3 p-5'>
                <div className='col-5 mt-5'>
                    <img src={imageURL} />
                </div>
                <div className='col-1'></div>
                
                <div className='col-5 mt-5 p-5'>
                    <h3>{heading}</h3>
                    <p className=' mt-2' style={{color:"#424242",fontSize:"1rem"}}>{paraDesc}</p>

                    <div>
                        <a href={tryDemo} >Try Demo <i class="fa fa-long-arrow-right" aria-hideen="true"></i></a>
                        <a href={learnMore} style={{marginLeft:"50px"}}>Learn More <i class="fa fa-long-arrow-right" aria-hideen="true"></i></a>
                    </div>

                    <div className='mt-3'>
                        <a href={googlePlay}><img src="images/googlePlayBadge.svg" /></a>
                        <a href={appStore}><img src="images/appstoreBadge.svg" style={{marginLeft:"15px"}} /></a>
                    </div>
                </div>
                <div className='col-1'></div>
            </div>
        </div>
     );
}

export default Leftimage;