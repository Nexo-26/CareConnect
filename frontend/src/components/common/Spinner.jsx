import React from 'react';

const Spinner = ({ size = 'medium', text }) => {
  const sizeClasses = {
    small: 'w-6 h-6 border-2',
    medium: 'w-10 h-10 border-3',
    large: 'w-16 h-16 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      <div className={`relative ${sizeClasses[size].split(' ')[0]} ${sizeClasses[size].split(' ')[1]}`}>
        <div className="absolute top-0 left-0 w-full h-full border-sky-500/10 rounded-full border-4"></div>
        <div className="absolute top-0 left-0 w-full h-full border-t-sky-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin border-4"></div>
      </div>
      {text && <span className="text-slate-400 text-xs font-medium tracking-wide">{text}</span>}
    </div>
  );
};

export default Spinner;
