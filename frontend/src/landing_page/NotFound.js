import React from 'react';
import {Link} from 'react-router-dom';


function NotFound() {
    return ( 
        <div className='container  mb-5 my-5'>
            <div className='row mt-5'>
                <div className='col mt-5 ' >
                    <h1 className='mt-5 fs-5 mx-4'>404</h1>
                    <h1 className=' mx-4 fs-3  '>Kiaan couldn’t find that page</h1>
                    <p className='p-3 mx-2'>We couldn’t find the page you were looking for.<br></br> Visit <Link to='/'>Zerodha’s home page</Link></p>
                </div>

                <div className='col'>
                    <img src='images/kiaan404.jpg' className='mt-5' style={{width:"60%"}} />
                </div>
            </div>
        </div>
     );
}

export default NotFound;