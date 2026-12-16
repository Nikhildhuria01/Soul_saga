import React from 'react';import {createRoot} from 'react-dom/client';import {BrowserRouter,Routes,Route} from 'react-router-dom';
import Menu from './Menu';import Kitchen from './Kitchen';import Admin from './Admin';import Qr from './Qr';import './style.css';
createRoot(document.getElementById('root')).render(<BrowserRouter><Routes>
<Route path="/" element={<div className="p center"><h1>SOUL SAGA</h1><p>Scan the QR code on your table to order.</p></div>}/>
<Route path="/t/:table" element={<Menu/>}/><Route path="/kitchen" element={<Kitchen/>}/><Route path="/admin" element={<Admin/>}/><Route path="/qr/:table?" element={<Qr/>}/></Routes></BrowserRouter>);
