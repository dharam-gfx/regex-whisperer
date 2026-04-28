'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FAQS } from '@/lib/constants';

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>( null );

  function toggle( i: number ) {
    setOpenIndex( ( prev ) => ( prev === i ? null : i ) );
  }

  return (
    <section className="mt-10">
      <h2 className="font-display text-[20px] font-bold text-frost mb-4">
        Frequently Asked Questions
      </h2>
      <div className="flex flex-col gap-2">
        {FAQS.map( ( item, i ) => {
          const isOpen = openIndex === i;
          return (
            <div
              key={item.q}
              className={
                'bg-surface border rounded-xl overflow-hidden transition-colors duration-200 ' +
                ( isOpen ? 'border-neon/40' : 'border-darkline' )
              }
            >
              <button
                type="button"
                onClick={() => toggle( i )}
                aria-expanded={isOpen}
                className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left cursor-pointer group"
              >
                <h3 className="font-display text-[14px] font-bold text-frost group-hover:text-neon transition-colors duration-150">
                  {item.q}
                </h3>
                <motion.span
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                  className={
                    'shrink-0 w-5 h-5 rounded-full border flex items-center justify-center text-[14px] leading-none transition-colors duration-200 ' +
                    ( isOpen
                      ? 'border-neon text-neon'
                      : 'border-darkline2 text-mist group-hover:border-neon/50 group-hover:text-neon' )
                  }
                >
                  +
                </motion.span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    key="body"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                    style={{ overflow: 'hidden' }}
                  >
                    <p className="text-[13px] text-mist leading-relaxed px-4 pb-4">
                      {item.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        } )}
      </div>
    </section>
  );
}
