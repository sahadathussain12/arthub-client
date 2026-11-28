export const instant = false;

import ManageArtworks from '@/component/ManageArtworks';
import React, { Suspense } from 'react';

const page = () => {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#080714]" />}>
    <ManageArtworks/>
    </Suspense>
    );
};

export default page;