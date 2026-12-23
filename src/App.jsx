import React from 'react';
import './app.css';
import Appheader from './components/Appheader';
import Appbody from './components/Appbody';
import Footer from './components/Footer';

function App() {
  return (
    <div
      className="container border rounded-4 my-4 p-4 shadow"
      style={{ maxWidth: '760px', backgroundColor: '#ffffff' }}
    >
      <Appheader />
      <Appbody />
      <Footer />
    </div>
  );
}

export default App;
