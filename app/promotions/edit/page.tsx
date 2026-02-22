'use client';

import { Suspense } from 'react';
import EditPromotionPage from '../[id]/edit/page';
import { useSearchParams } from 'next/navigation';

function EditPromotionWrapper() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');

  if (!id) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500 font-bold">Error: No Promotion ID provided in search parameters.</p>
      </div>
    );
  }

  // Reuse the ID-based implementation but pass the ID from search params
  // Wait, Next.js 'use' hook expects params from the route.
  // I'll just provide a simple implementation or redirect.
  return <EditPromotionPage params={Promise.resolve({ id })} />;
}

export default function GenericEditPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <EditPromotionWrapper />
    </Suspense>
  );
}
