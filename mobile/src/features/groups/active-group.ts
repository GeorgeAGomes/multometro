import type { Group } from './groups';

export type GroupListItem = { id: string; data: Group };

export function selectActiveGroup(groups: readonly GroupListItem[], lastGroupId: string | null) {
  const remembered = groups.find(({ id }) => id === lastGroupId);
  if (remembered) return remembered;

  return groups.reduce<GroupListItem | undefined>((latest, group) => {
    if (!latest || group.data.createdAt.toMillis() > latest.data.createdAt.toMillis()) return group;
    return latest;
  }, undefined);
}
