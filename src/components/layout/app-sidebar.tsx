import { Link, useRouterState } from "@tanstack/react-router";
import { Home, MessageCircle, Receipt, ShoppingBag, Store, UserRound } from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useCart } from "@/lib/cart/cart-context";

const items = [
  { title: "Home", url: "/", icon: Home },
  { title: "Discover Restaurants", url: "/discover", icon: Store },
  { title: "AI Food Ordering Chat", url: "/chat", icon: MessageCircle },
  { title: "My Cart", url: "/cart", icon: ShoppingBag },
  { title: "My Orders", url: "/orders", icon: Receipt },
  { title: "Profile and Settings", url: "/profile", icon: UserRound },
] as const;

export function AppSidebar() {
  const { state, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { totals } = useCart();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="px-3 py-4">
        <Link to="/" onClick={() => setOpenMobile(false)} aria-label="Twiggy Genie home">
          <BrandLogo showName={!collapsed} className="text-sidebar-foreground" />
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {items.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.url}
                    tooltip={item.title}
                    className="h-10 rounded-xl data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground"
                  >
                    <Link to={item.url} onClick={() => setOpenMobile(false)}>
                      <item.icon aria-hidden="true" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                  {item.url === "/cart" && totals.itemCount > 0 && (
                    <SidebarMenuBadge className="top-2.5">{totals.itemCount}</SidebarMenuBadge>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      {!collapsed && (
        <SidebarFooter className="p-3">
          <p className="rounded-xl bg-sidebar-accent px-3 py-2.5 text-xs leading-relaxed text-sidebar-foreground/80">
            Early preview. Sign-in, ordering and the AI assistant are not connected yet.
          </p>
        </SidebarFooter>
      )}
    </Sidebar>
  );
}
