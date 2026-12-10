import { useRef } from 'react';
import { ScrollView, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { Avatar } from './Avatar';
import { BottomSheet } from './BottomSheet';
import { BottomSheetHeader } from './BottomSheetHeader';
import { Button } from './Button';
import { ListRow } from './ListRow';

export function GroupSwitcherSheet({ visible, groups, activeId, onClose, onSelect, onCreate, onJoin }: {
  visible: boolean;
  groups: readonly { id: string; name: string; subtitle: string }[];
  activeId: string;
  onClose: () => void;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onJoin: () => void;
}) {
  const { space } = useTheme();
  const nextScreen = useRef<(() => void) | null>(null);

  function openAfterClose(action: () => void) {
    if (nextScreen.current) return;
    nextScreen.current = action;
    onClose();
  }

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      onDismiss={() => {
        const action = nextScreen.current;
        nextScreen.current = null;
        action?.();
      }}
    >
      <BottomSheetHeader title="Seus grupos" onClose={onClose} />
      <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ gap: space.xs }}>
        {groups.map((group) => (
          <ListRow
            key={group.id}
            title={group.name}
            subtitle={group.subtitle}
            leading={<Avatar kind="group" name={group.name} />}
            selection={{ selected: group.id === activeId, showCheck: true, onPress: () => onSelect(group.id) }}
          />
        ))}
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: space.xs, paddingTop: space.xs }}>
        <View style={{ flex: 1 }}>
          <Button label="Criar grupo" icon="add-outline" variant="secondary" onPress={() => openAfterClose(onCreate)} />
        </View>
        <View style={{ flex: 1 }}>
          <Button label="Entrar" icon="qr-code-outline" variant="secondary" onPress={() => openAfterClose(onJoin)} />
        </View>
      </View>
    </BottomSheet>
  );
}
