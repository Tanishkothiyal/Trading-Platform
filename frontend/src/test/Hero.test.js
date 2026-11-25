import React from 'react';
import {render,screen} from '@testing-library/react';
import '@testing-library/jest-dom';
import Hero from '../landing_page/home/Hero';

// Test Suite

describe('Hero Component', () =>{
    test('render hero image',()=>{
        render(<Hero />);
        const heroImage = screen.getByAltText('HeroImage');
        expect(heroImage).toBeInTheDocument();
        expect(heroImage).toHaveAttribute('src','images/homeHero.png');
    });

    test('render signup button',()=>{
        render(<Hero />);
        const signupButton = screen.getByRole('button', { name: 'Signup Now' });
        expect(signupButton).toBeInTheDocument();
        expect(signupButton).toHaveClass('btn btn-primary p-2');
    });


    test('render Heading',()=>{
        render(<Hero />);
        const heading = screen.getByRole('heading', { name: 'Invest in everything' });
        expect(heading).toBeInTheDocument();
    });
})