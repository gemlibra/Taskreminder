import React from 'react';

function Footer() {
  return (
    <div
      className="card border rounded-3 mt-3 text-center"
      style={{ backgroundColor: 'blue', color: 'white' }}
    >
      <div className="card-body py-2">
        <p className="m-0 fw-semibold" style={{ color: 'white', fontSize: '0.9rem' }}>
          &copy; {new Date().getFullYear()} j3zglobalitsolutions.com &bull; All Rights Reserved
        </p>
      </div>
    </div>
  );
}

export default Footer;