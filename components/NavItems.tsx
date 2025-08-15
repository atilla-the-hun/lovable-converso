'use client';

import Link from "next/link";
import {usePathname} from "next/navigation";
import {cn} from "@/lib/utils";

const navItems = [
    { label:'Home', href: '/' },
    { label: 'Assistants', href: '/companions' },
    { label: 'Interactions', href: '/my-journey' },
]

const NavItems = ({ direction = 'row', setIsOpen }: { direction?: 'row' | 'col', setIsOpen?: (isOpen: boolean) => void }) => {
    const pathname = usePathname();

    const handleLinkClick = () => {
        if (setIsOpen) {
            setIsOpen(false);
        }
    };

    return (
        <nav className={cn("flex gap-4", {
            'flex-col items-start': direction === 'col',
            'flex-row items-center': direction === 'row',
        })}>
            {navItems.map(({ label, href }) => (
                <Link
                    href={href}
                    key={label}
                    className={cn('text-[13px] md:text-[16px]', pathname === href && 'text-primary font-semibold')}
                    onClick={handleLinkClick}
                >
                    {label}
                </Link>
            ))}
        </nav>
    )
}

export default NavItems
