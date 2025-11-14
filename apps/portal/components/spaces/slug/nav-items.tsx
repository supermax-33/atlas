import type { LucideIcon } from 'lucide-react';
import {
  CreditCardIcon,
  HomeIcon,
  LockKeyholeIcon,
  SettingsIcon,
  StoreIcon,
  UserIcon,
  UserPlus2Icon
} from 'lucide-react';

import { replaceSpaceSlug, routes } from '@workspace/routes';

type NavItem = {
  title: string;
  href: string;
  disabled?: boolean;
  external?: boolean;
  icon: LucideIcon;
};

export function createMainNavItems(slug: string): NavItem[] {
  return [
    {
      title: 'Home',
      href: replaceSpaceSlug(routes.portal.spaces.slug.Home, slug),
      icon: HomeIcon
    },
    {
      title: 'Settings',
      href: replaceSpaceSlug(routes.portal.spaces.slug.settings.Index, slug),
      icon: SettingsIcon
    }
  ];
}

export function createAccountNavItems(slug: string): NavItem[] {
  return [
    {
      title: 'Profile',
      href: replaceSpaceSlug(
        routes.portal.spaces.slug.settings.account.Profile,
        slug
      ),
      icon: UserIcon
    },
    {
      title: 'Security',
      href: replaceSpaceSlug(
        routes.portal.spaces.slug.settings.account.Security,
        slug
      ),
      icon: LockKeyholeIcon
    }
  ];
}

export function createSpaceNavItems(slug: string): NavItem[] {
  return [
    {
      title: 'General',
      href: replaceSpaceSlug(
        routes.portal.spaces.slug.settings.space.General,
        slug
      ),
      icon: StoreIcon
    },
    {
      title: 'Members',
      href: replaceSpaceSlug(
        routes.portal.spaces.slug.settings.space.Members,
        slug
      ),
      icon: UserPlus2Icon
    },
    {
      title: 'Billing',
      href: replaceSpaceSlug(
        routes.portal.spaces.slug.settings.space.Billing,
        slug
      ),
      icon: CreditCardIcon
    }
  ];
}
