import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('portfolio-theme');
    return saved || 'dark'; // default theme is dark
  });

  useEffect(() => {
    const body = document.body;
    if (theme === 'light') {
      body.classList.add('light');
    } else {
      body.classList.remove('light');
    }
    localStorage.setItem('portfolio-theme', theme);
  }, [theme]);

  const [careerMode, setCareerMode] = useState(() => {
    const saved = localStorage.getItem('portfolio-career-mode');
    return saved || 'software_engineering'; 
  });

  useEffect(() => {
    localStorage.setItem('portfolio-career-mode', careerMode);
  }, [careerMode]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const toggleCareerMode = () => {
    setCareerMode(prev => {
      if (prev === 'software_engineering') return 'food_beverage';
      if (prev === 'food_beverage') return 'accounting_management';
      return 'software_engineering';
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, careerMode, toggleCareerMode, setCareerMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
