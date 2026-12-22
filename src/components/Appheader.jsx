import React from 'react';

function Appheader() {
  return (
    <div
      className="card border rounded-3 mb-3 text-center"
      style={{ backgroundColor: 'lightblue', color: 'white' }}
    >
      <div className="card-body py-3">
        <h1
          className="fw-bold m-0"
          style={{ color: 'white', fontWeight: 'bold', letterSpacing: '0.5px' }}
        >
          TaskTracker &amp; Reminder
        </h1>
      </div>
    </div>
  );
}

export default Appheader;