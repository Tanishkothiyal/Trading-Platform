import React from 'react';


function Rightimage({heading, paraDesc , RightMore , imageURL}) {
    return ( 
        <div className='container mt-3'>
            <div className='row align-items-center'>
                <div className='col-6'>
                    <h3>{heading}</h3>
                    <p>{paraDesc}</p>
                    <a href={RightMore}>Learn More  <i class="fa fa-long-arrow-right" aria-hideen="true"></i></a>
                </div>
                <div className='col-6'>
                    <img src={imageURL} />
                </div>
            </div>
        </div>
     );
}

export default Rightimage;