'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import PromptPanel from './PromptPanel';
import PromptHistory, { recordPrompt } from './PromptHistory';
import Spinner from './Spinner';
import ResultPanel from './ResultPanel';
import SavedRegex, { saveItem } from './SavedRegex';
import SeoSection from './SeoSection';
import type { RegexResult } from '@/lib/types';

async function shareResult(): Promise<void> {
  const url = globalThis.location.href;
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Regex Whisperer', url });
      return;
    } catch {
      // fall through to clipboard
    }
  }
  navigator.clipboard.writeText(url).then(() => {
    alert('Link copied to clipboard!');
  });
}

export default function RegexWhispererClient() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<RegexResult | null>(null);
  const [copyLabel, setCopyLabel] = useState('copy');
  const autoRan = useRef(false);

  const generate = useCallback(
    async (value?: string) => {
      const text = (value ?? prompt).trim();
      if (!text) return;

      setLoading(true);
      setError('');
      setResult(null);

      try {
        const res = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: text }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? 'Unknown error');
        const r = data as RegexResult;
        setResult(r);
        saveItem(text, r);
        recordPrompt(text);
      } catch (e: unknown) {
        setError('Something went wrong: ' + (e instanceof Error ? e.message : String(e)));
      } finally {
        setLoading(false);
      }
    },
    [prompt],
  );

  useEffect(() => {
    const q = searchParams.get('q');
    if (q && !autoRan.current) {
      autoRan.current = true;
      setPrompt(q);
      generate(q);
    }
  }, [searchParams, generate]);

  function handleGenerate() {
    const params = new URLSearchParams();
    params.set('q', prompt.trim());
    router.replace('?' + params.toString(), { scroll: false });
    generate();
  }

  function copyRegex() {
    if (!result) return;
    const text = '/' + result.regex + '/' + (result.flags ?? '');
    navigator.clipboard.writeText(text).then(() => {
      setCopyLabel('copied!');
      setTimeout(() => setCopyLabel('copy'), 1500);
    });
  }

  return (
    <div className="relative z-1 max-w-300 mx-auto px-3 sm:px-4 pb-10">

      <PromptPanel
        prompt={prompt}
        loading={loading}
        onPromptChange={setPrompt}
        onGenerate={handleGenerate}
      />

      <PromptHistory onSelect={(p) => { setPrompt(p); generate(p); }} />

      {loading && <Spinner />}

      <AnimatePresence>
        {error && (
          <motion.div
            key="error"
            className="bg-coral/5 border border-coral/20 rounded-lg px-4 py-3 text-coral text-[13px] mb-3"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.25 }}
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {result && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <ResultPanel
              result={result}
              copyLabel={copyLabel}
              onCopy={copyRegex}
              onShare={shareResult}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-3">
        <SavedRegex />
      </div>

      <SeoSection />
    </div>
  );
}
