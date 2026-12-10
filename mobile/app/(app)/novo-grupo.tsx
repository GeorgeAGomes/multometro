import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/Button';
import { GroupWizardHeader } from '../../src/components/GroupWizardHeader';
import { PresetCard } from '../../src/components/PresetCard';
import { challengePresets, type PresetId } from '../../src/features/groups/presets';
import { useTheme } from '../../src/theme/ThemeProvider';

const sections = [...new Set(challengePresets.map(({ section }) => section))].map((title) => ({
  title,
  presets: challengePresets.filter(({ section }) => section === title),
}));

export default function NewGroupScreen() {
  const router = useRouter();
  const { colors, layout, space, type } = useTheme();
  const [selected, setSelected] = useState<PresetId>();

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={{
        flex: 1, width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center',
        paddingHorizontal: layout.screenPadding,
      }}>
        <GroupWizardHeader step={1} onBack={() => {
          if (router.canGoBack()) router.back();
          else router.replace('/inicio');
        }} />

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingVertical: space.md, gap: space.md }}>
          <Text accessibilityRole="header" style={[type.title2, { color: colors.text.primary }]}>
            Qual vai ser o desafio do grupo?
          </Text>
          <View accessibilityRole="radiogroup" style={{ gap: space.md }}>
            {sections.map(({ title, presets }) => (
              <View key={title} style={{ gap: space.xs }}>
                <Text accessibilityRole="header" style={[type.label, { color: colors.text.secondary }]}>{title}</Text>
                {presets.map(({ id, title: name, subtitle, icon }) => (
                  <PresetCard
                    key={id} title={name} subtitle={subtitle} icon={icon}
                    selected={selected === id} onSelect={() => setSelected(id)}
                  />
                ))}
              </View>
            ))}
          </View>
        </ScrollView>

        <View style={{ backgroundColor: colors.bg.screen, paddingVertical: space.sm }}>
          <Button
            label="Continuar" disabled={!selected}
            onPress={() => {
              if (selected) router.push({ pathname: '/novo-grupo/nome', params: { preset: selected } });
            }}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
