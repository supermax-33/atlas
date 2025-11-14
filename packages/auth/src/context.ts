import { cache } from 'react';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { getRedirectToSignIn } from '@workspace/auth/redirect';
import { checkSession } from '@workspace/auth/session';
import { prisma } from '@workspace/database/client';
import { routes } from '@workspace/routes';

import { dedupedAuth, signOut } from '.';

const dedupedGetActiveSpace = cache(async function () {
  // Read space slug from the HTTP header
  const headerList = await headers();
  const spaceSlug = headerList.get('x-space-slug');
  if (!spaceSlug) {
    // Instead of not-found we can just redirect.
    console.warn('No space slug in headers. Check middleware.');
    return redirect(routes.portal.spaces.Index);
  }

  const space = await prisma.space.findFirst({
    where: { slug: spaceSlug },
    select: {
      id: true,
      logo: true,
      name: true,
      slug: true,
      memberships: {
        select: {
          userId: true
        }
      },
      billingCustomerId: true,
      subscriptions: {
        select: {
          id: true,
          active: true,
          status: true,
          cancelAtPeriodEnd: true,
          currency: true,
          provider: true,
          trialStartsAt: true,
          trialEndsAt: true,
          periodStartsAt: true,
          periodEndsAt: true,
          items: true
        }
      },
      orders: {
        select: {
          id: true,
          status: true,
          currency: true,
          provider: true,
          items: true
        }
      }
    }
  });
  if (!space) {
    // Instead of not-found we can just redirect.
    return redirect(routes.portal.spaces.Index);
  }

  return {
    ...space,
    logo: space.logo ? space.logo : undefined
  };
});

const dedupedGetUserInfo = cache(async function (userId: string) {
  const userInfo = await prisma.user.findFirst({
    where: { id: userId },
    select: {
      completedOnboarding: true,
      memberships: {
        select: {
          spaceId: true,
          role: true,
          isOwner: true
        }
      }
    }
  });
  if (!userInfo) {
    // Should not happen, but if it does let's sign out the user.
    // One possible scenario is if someone is fiddling with the database while a user is still logged in.
    return signOut({ redirectTo: routes.portal.auth.SignIn });
  }

  return userInfo;
});

export async function getAuthContext() {
  const session = await dedupedAuth();
  if (!checkSession(session)) {
    return redirect(getRedirectToSignIn());
  }

  const userInfo = await dedupedGetUserInfo(session.user.id);

  const enrichedSession = {
    ...session,
    user: {
      ...session.user,
      ...userInfo
    }
  };

  return { session: enrichedSession };
}

export async function getAuthSpaceContext() {
  const session = await dedupedAuth();
  if (!checkSession(session)) {
    return redirect(getRedirectToSignIn());
  }

  const activeSpace = await dedupedGetActiveSpace();
  const userInfo = await dedupedGetUserInfo(session.user.id);
  if (!userInfo.memberships.some((m) => m.spaceId == activeSpace.id)) {
    // Instead of forbidden we can just redirect.
    return redirect(routes.portal.spaces.Index);
  }

  const enrichedSession = {
    ...session,
    user: {
      ...session.user,
      ...userInfo
    }
  };

  return { session: enrichedSession, space: activeSpace };
}
