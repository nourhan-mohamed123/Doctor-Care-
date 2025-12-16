import React from 'react';

export const getServiceIcon = (serviceName) => {
  const name = serviceName?.toLowerCase() || '';
  
  if (name.includes('cardiology') || name.includes('القلب')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.42 4.58a5.4 5.4 0 0 0-7.65 0l-.77.78-.77-.78a5.4 5.4 0 0 0-7.65 0C1.46 6.7 1.33 10.28 4 13l8 8 8-8c2.67-2.72 2.54-6.3.42-8.42z"></path>
        <path d="M12 5.36l-1.41-1.42a6.4 6.4 0 1 0 9.05 9.06l-1.41-1.42"></path>
      </svg>
    );
  }
  
  if (name.includes('dermatology') || name.includes('الجلدية')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <path d="M8 14s1.5 2 4 2 4-2 4-2"></path>
        <line x1="9" y1="9" x2="9.01" y2="9"></line>
        <line x1="15" y1="9" x2="15.01" y2="9"></line>
        <path d="M12 2a10 10 0 0 1 10 10"></path>
      </svg>
    );
  }
  
  if (name.includes('neurology') || name.includes('الأعصاب')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z"></path>
        <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z"></path>
      </svg>
    );
  }
  
  if (name.includes('orthopedics') || name.includes('العظام')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 12c-2.5 0-4.5-2-4.5-4.5S9.5 3 12 3s4.5 2 4.5 4.5-2 4.5-4.5 4.5z"></path>
        <path d="M12 12v9"></path>
        <path d="M12 21a4 4 0 0 0 4-4"></path>
        <path d="M12 21a4 4 0 0 1-4-4"></path>
        <path d="M8 16h8"></path>
      </svg>
    );
  }
  
  if (name.includes('pediatrics') || name.includes('الأطفال')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="5" r="3"></circle>
        <path d="M6.5 12.5l1.5 5 1.5-2.5 2.5 2.5 2.5-2.5 1.5 2.5 1.5-5"></path>
        <path d="M5 10l.5 3"></path>
        <path d="M19 10l-.5 3"></path>
        <path d="M12 8a6 6 0 0 0-6 6v3h12v-3a6 6 0 0 0-6-6z"></path>
      </svg>
    );
  }
  
  if (name.includes('mental') || name.includes('النفسية')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a10 10 0 1 0 10 10"></path>
        <path d="M12 12a5 5 0 1 0 5 5"></path>
        <path d="M12 12a2.5 2.5 0 1 0 2.5 2.5"></path>
      </svg>
    );
  }
  
  if (name.includes('emergency') || name.includes('الطوارئ')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
        <path d="M12 10v4"></path>
        <path d="M10 12h4"></path>
      </svg>
    );
  }
  
  if (name.includes('laboratory') || name.includes('المختبر')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 2v7.31"></path>
        <path d="M14 2v7.31"></path>
        <path d="M8.5 2h7"></path>
        <path d="M14 9.3a6.5 6.5 0 1 1-4 0"></path>
      </svg>
    );
  }

  // Default icon
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  );
};
