export const instant = false;
import AddArtworkPage from '@/component/Add-Artwork';
import { ProfileContent } from '@/component/ProfileContent';
import React, { Suspense } from 'react';

const page = () => {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#080714]" />}>
     <AddArtworkPage/>
    </Suspense>
    );
};

export default page;