import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/* tailwind-merge must know the design system scales, or it reads text-14 as a colour and drops it next to text-ink */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['12', '14', '16', '20', '32'],
      radius: ['4', '6', '8', '10', '12', '16', '24'],
      shadow: ['e1', 'e2', 'e3', 'e4'],
    },
  },
});

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
