'use client';

import { Toaster as Sonner, toast } from 'sonner';

/* .ds-toast: dark, 360 wide, bottom right, 4 seconds */
function Toaster() {
  return (
    <Sonner
      position="bottom-right"
      offset={24}
      duration={4000}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'flex w-[360px] items-start gap-3 rounded-12 bg-n-900 px-4 py-3.5 text-14 text-white shadow-e4',
          icon: 'mt-0.5 text-g-300 [&_svg]:size-5',
          error: '[&_[data-icon]]:text-[#ff9c9c]',
          description: 'text-12 text-white/64',
          closeButton: 'text-white/64',
        },
      }}
    />
  );
}

export { Toaster, toast };
