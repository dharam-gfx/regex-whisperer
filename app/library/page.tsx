import { Suspense } from 'react';
import RegexLibrary from '@/components/RegexLibrary';
import Spinner from '@/components/Spinner';

export const metadata = {
  title: 'Regex Library',
  description:
    'Searchable library of 502 production-ready regex patterns with copy-ready code samples in JavaScript, TypeScript, Python, Java, C#, C++, C, Go, Ruby, Kotlin and Swift.',
};

export default function LibraryPage() {
  return (
    <div className="max-w-300 mx-auto px-3 sm:px-4 pb-10">
      <Suspense fallback={<Spinner />}>
        <RegexLibrary />
      </Suspense>
    </div>
  );
}
