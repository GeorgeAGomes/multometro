import { Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { Button } from './Button';
import { IconButton } from './IconButton';

export function GroupWizardHeader({ step, onBack, disabled = false }: { step: 1 | 2; onBack: () => void; disabled?: boolean }) {
  const { colors, layout, radius, space, type } = useTheme();

  return (
    <View style={{ gap: space.xs }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xxs }}>
        <View style={{ flex: 1, alignItems: 'flex-start', minHeight: layout.minTouch, justifyContent: 'center' }}>
          {step === 1
            ? <Button variant="link" label="Cancelar" disabled={disabled} onPress={onBack} />
            : <IconButton icon="chevron-back" label="Voltar" disabled={disabled} onPress={onBack} />}
        </View>
        <Text style={[type.headline, { color: colors.text.primary, flex: 1, textAlign: 'center' }]}>Novo grupo</Text>
        <Text style={[type.footnote, { color: colors.text.secondary, flex: 1, textAlign: 'right' }]}>{step} de 2</Text>
      </View>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel="Progresso da criação do grupo"
        accessibilityValue={{ min: 0, now: step, max: 2 }}
        style={{ backgroundColor: colors.bg.sunken, borderRadius: radius.pill }}
      >
        <View style={{
          width: step === 1 ? '50%' : '100%', height: space.xxs,
          backgroundColor: colors.bg.accent, borderRadius: radius.pill,
        }} />
      </View>
    </View>
  );
}
