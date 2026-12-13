'use client';

import { useEffect } from 'react';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';

const TOUR_STORAGE_KEY = 'edupredict_onboarding_done';

export function startOnboardingTour() {
  const d = driver({
    showProgress: true,
    allowClose: true,
    steps: [
      {
        popover: {
          title: 'Welcome to EduPredict-AI! (স্বাগতম)',
          description:
            'Explore AI-powered student risk predictions, SHAP explainability, and CSV batch uploads.',
        },
      },
      {
        popover: {
          title: 'Quick Search (⌘K / Ctrl+K)',
          description:
            'Press ⌘K anytime to jump to any student, dashboard, or prediction tool.',
        },
      },
      {
        popover: {
          title: 'Keyboard Shortcuts (?)',
          description:
            'Press "?" to view all keyboard shortcuts. You can restart this tour anytime from Settings.',
        },
      },
    ],
    onDestroyed: () => {
      try {
        localStorage.setItem(TOUR_STORAGE_KEY, 'true');
      } catch {
        // Ignore storage errors
      }
    },
  });

  d.drive();
}

export function OnboardingTour() {
  useEffect(() => {
    try {
      const done = localStorage.getItem(TOUR_STORAGE_KEY);
      if (!done) {
        const timer = setTimeout(() => {
          startOnboardingTour();
        }, 900);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  return null;
}
