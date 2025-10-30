
import React from 'react';

interface SpinnerProps {
    size?: string;
}

const Spinner: React.FC<SpinnerProps> = ({ size = '8' }) => {
  return (
    <div className={`w-${size} h-${size} border-4 border-sky-500 border-t-transparent rounded-full animate-spin`}></div>
  );
};

export default Spinner;
