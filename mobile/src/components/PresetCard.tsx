import type { ComponentProps } from 'react';
import { ListRow } from './ListRow';

type PresetCardProps = Pick<ComponentProps<typeof ListRow>, 'title' | 'subtitle'> & {
  icon: NonNullable<ComponentProps<typeof ListRow>['icon']>;
  selected: boolean;
  onSelect: () => void;
};

export function PresetCard({ selected, onSelect, ...preset }: PresetCardProps) {
  return <ListRow {...preset} selection={{ selected, onPress: onSelect }} />;
}
