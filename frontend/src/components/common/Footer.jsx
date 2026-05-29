import React from 'react';
import { HeartPulse } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="border-t border-slate-900 bg-slate-950/70 py-8 px-6 mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-sky-500/20 flex items-center justify-center">
            <HeartPulse className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <span className="text-sm font-semibold tracking-wide text-slate-300">
            CareConnect
          </span>
        </div>
        
        <p className="text-xs text-slate-500 text-center md:text-left">
          © {new Date().getFullYear()} CareConnect Digital Health. MedVantage Global Interview Project. All rights reserved.
        </p>

        <div className="flex items-center gap-4 text-xs text-slate-500">
          <a href="#" className="hover:text-sky-400 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-sky-400 transition-colors">Terms of Service</a>
          <span className="text-slate-700">|</span>
          <span className="text-slate-400">support@careconnect.med</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
