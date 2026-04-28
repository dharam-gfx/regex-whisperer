import { Suspense } from 'react';
import RegexVisualizerClient from '@/components/RegexVisualizerClient';
import Spinner from '@/components/Spinner';

export const metadata = {
  title: 'Regex Visualizer',
  description:
    'Interactive regex visualizer: see how your pattern parses, understand each token, and watch it match text character-by-character.',
};

export default function VisualizerPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <RegexVisualizerClient />
    </Suspense>
  );
}
