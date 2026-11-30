import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export const NotFound: React.FC = () => {
  const nav = useNavigate();
  return (
    <div className="flex-1 flex flex-col bg-[#f4f4f4] dark:bg-[#0a0a0a] min-h-full items-center justify-center px-5">
      <div className="text-center max-w-xs w-full">
        <div className="text-[72px] font-[700] text-[#0f0f0f] dark:text-[#e1e1e1] leading-none tracking-tighter mb-2">404</div>
        <p className="text-[14px] font-[500] text-[#75757e] dark:text-[#818181] mb-7">
          This page doesn't exist.
        </p>
        <Button variant="primary" onClick={() => nav('/')} className="w-full">
          Go Home
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
