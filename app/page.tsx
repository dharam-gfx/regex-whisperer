import { Suspense } from 'react';
import RegexWhispererClient from '@/components/RegexWhispererClient';
import Spinner from '@/components/Spinner';

export default function Page() {
  return (
    <Suspense fallback={<Spinner />}>
      <RegexWhispererClient />
    </Suspense>
  );
}


