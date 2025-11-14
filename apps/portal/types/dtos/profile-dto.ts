import { type Role } from '@workspace/database';

import type { PersonalDetailsDto } from '~/types/dtos/personal-details-dto';
import type { PreferencesDto } from '~/types/dtos/preferences-dto';

type ActiveSpacePermissions = { isOwner: boolean; role: Role };

export type ProfileDto = PersonalDetailsDto &
  PreferencesDto &
  ActiveSpacePermissions;
