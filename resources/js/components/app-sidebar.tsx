import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import { BarChart3, Beaker, Boxes, Factory, FileBarChart, Folder, LayoutGrid, PackageCheck, ShoppingCart } from 'lucide-react';
import AppLogo from './app-logo';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        url: '/dashboard',
        icon: LayoutGrid,
    },
    {
        title: 'Bahan Baku',
        url: '/masters/raw-materials',
        icon: Beaker,
    },
    {
        title: 'Bahan Penolong',
        url: '/masters/support-materials',
        icon: Boxes,
    },
    {
        title: 'Produk',
        url: '/masters/products',
        icon: PackageCheck,
    },
    {
        title: 'Overhead',
        url: '/masters/overheads',
        icon: BarChart3,
    },
    {
        title: 'Purchase Order',
        url: '/transactions/purchase-orders',
        icon: ShoppingCart,
    },
    {
        title: 'Good Receipt',
        url: '/transactions/good-receipts',
        icon: PackageCheck,
    },
    {
        title: 'Produksi',
        url: '/transactions/productions',
        icon: Factory,
    },
    {
        title: 'Laporan HPP',
        url: '/reports/hpp',
        icon: FileBarChart,
    },
];

const footerNavItems: NavItem[] = [
    {
        title: 'Repository',
        url: '/',
        icon: Folder,
    },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
