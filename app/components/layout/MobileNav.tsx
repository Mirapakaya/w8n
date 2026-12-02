import React from 'react';

/**
 * In Cobalt's architecture, #sidebar (AdaptiveSidebar) automatically transforms into
 * the mobile bottom tab bar at @media (max-width: 535px).
 * MobileNav returns null so there is never a duplicate navigation bar.
 */
export const MobileNav: React.FC = () => {
  return null;
};

export default MobileNav;
