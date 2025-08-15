'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from '@/components/ui/sheet';
import NavItems from '@/components/NavItems';

const MobileMenu = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" className="md:hidden">
          <Image
            src="/icons/menus.png"
            alt="menu"
            width={24}
            height={24}
          />
        </Button>
      </SheetTrigger>
      <SheetContent className="flex flex-col gap-6 bg-white md:hidden">
        <SheetHeader>
          <SheetTitle></SheetTitle>
          <SheetDescription>
          </SheetDescription>
        </SheetHeader>
        <Link href="/" className="flex items-center gap-2">
          <Image src="/images/logo.svg" alt="Converso" width={32} height={32} />
          <span className="font-bold">Converso</span>
        </Link>
        <NavItems direction="col" setIsOpen={setIsOpen} />
      </SheetContent>
    </Sheet>
  );
};

export default MobileMenu;
