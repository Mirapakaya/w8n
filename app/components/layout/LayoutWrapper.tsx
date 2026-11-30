import React from 'react';

interface LayoutWrapperProps { children: React.ReactNode; }

export const LayoutWrapper: React.FC<LayoutWrapperProps> = ({ children }) => (
  <div className="w-full h-[100dvh] overflow-hidden">{children}</div>
);
