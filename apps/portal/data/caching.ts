export enum UserCacheKey {
  Spaces,
  Profile,
  PersonalDetails,
  Preferences,
  MultiFactorAuthentication,
  Sessions
}

export enum SpaceCacheKey {
  SpaceLogo,
  SpaceDetails,
  Members,
  Invitations,
  Webhooks
}

export class Caching {
  private static readonly USER_PREFIX = 'user';
  private static readonly SPACE_PREFIX = 'space';

  private static joinKeyParts(...parts: string[]): string[] {
    return parts.filter((part) => part.length > 0);
  }

  private static joinTagParts(...parts: string[]): string {
    return parts.filter((part) => part.length > 0).join(':');
  }

  public static createUserKeyParts(
    key: UserCacheKey,
    userId: string,
    ...additionalKeyParts: string[]
  ): string[] {
    if (!userId) {
      throw new Error('User ID cannot be empty');
    }
    return this.joinKeyParts(
      this.USER_PREFIX,
      userId,
      UserCacheKey[key].toLowerCase(),
      ...additionalKeyParts
    );
  }

  public static createUserTag(
    key: UserCacheKey,
    userId: string,
    ...additionalTagParts: string[]
  ): string {
    if (!userId) {
      throw new Error('User ID cannot be empty');
    }
    return this.joinTagParts(
      this.USER_PREFIX,
      userId,
      UserCacheKey[key].toLowerCase(),
      ...additionalTagParts
    );
  }

  public static createSpaceKeyParts(
    key: SpaceCacheKey,
    spaceId: string,
    ...additionalKeyParts: string[]
  ): string[] {
    if (!spaceId) {
      throw new Error('Space ID cannot be empty');
    }
    return this.joinKeyParts(
      this.SPACE_PREFIX,
      spaceId,
      SpaceCacheKey[key].toLowerCase(),
      ...additionalKeyParts
    );
  }

  public static createSpaceTag(
    key: SpaceCacheKey,
    spaceId: string,
    ...additionalTagParts: string[]
  ): string {
    if (!spaceId) {
      throw new Error('Space ID cannot be empty');
    }
    return this.joinTagParts(
      this.SPACE_PREFIX,
      spaceId,
      SpaceCacheKey[key].toLowerCase(),
      ...additionalTagParts
    );
  }
}

export const defaultRevalidateTimeInSeconds =
  process.env.NODE_ENV === 'production' ? 3600 : 120;
