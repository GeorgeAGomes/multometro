import { useState, type PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { IconButton } from '../../components/IconButton';
import { InlineError } from '../../components/InlineError';
import { PasswordField } from '../../components/PasswordField';
import { SegmentedControl } from '../../components/SegmentedControl';
import { Skeleton } from '../../components/Skeleton';
import { StatusChip } from '../../components/StatusChip';
import { TextField } from '../../components/TextField';
import { useTheme } from '../../theme/ThemeProvider';

const segments = [
  { value: 'overview', label: 'Visão geral' },
  { value: 'ranking', label: 'Ranking' },
] as const;

type Segment = typeof segments[number]['value'];

export function ComponentCatalog({ onBack }: { onBack: () => void }) {
  const { colors, layout, radius, space, type } = useTheme();
  const [segment, setSegment] = useState<Segment>('overview');
  const [loading, setLoading] = useState(false);
  const [action, setAction] = useState('');
  const swatches = [
    ['Rosa', colors.bg.accent], ['Rosa escuro', colors.text.link], ['Rosa claro', colors.bg.highlight],
    ['Ameixa', colors.bg.brand], ['Texto', colors.text.primary], ['Texto secundário', colors.text.secondary],
    ['Fundo', colors.bg.screen], ['Superfície', colors.bg.surface], ['Borda', colors.border.default],
  ] as const;
  const specimens = [
    ['display', 'Cada turma tem seu combinado.'], ['title1', 'Hoje'], ['title2', 'Quem mais atrasa'],
    ['title3', 'Nenhum grupo por aqui'], ['headline', 'Bruno'],
    ['body', 'Durante dezembro, de segunda a sexta.'], ['footnote', 'Dezembro · fecha em 21 dias'],
  ] as const;

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{
        width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center',
        paddingHorizontal: layout.screenPadding, paddingBottom: space.xxl, gap: space.lg,
      }}>
        <View style={{ alignItems: 'flex-start', gap: space.xs }}>
          <IconButton icon="arrow-back" label="Voltar" onPress={onBack} />
          <Text accessibilityRole="header" style={[type.title1, { color: colors.text.primary }]}>Design system</Text>
        </View>

        <CatalogSection title="Cores">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
            {swatches.map(([label, color]) => (
              <View key={label} style={{ flexBasis: '29%', flexGrow: 1, gap: space.xxs }}>
                <View style={{
                  minHeight: layout.controlHeight, backgroundColor: color, borderRadius: radius.sm,
                  borderColor: colors.border.default, borderWidth: StyleSheet.hairlineWidth,
                }} />
                <Text style={[type.footnote, { color: colors.text.primary }]}>{label}</Text>
              </View>
            ))}
          </View>
        </CatalogSection>

        <CatalogSection title="Tipografia">
          {specimens.map(([token, example]) => (
            <View key={token} style={{
              gap: space.xxs, paddingBottom: space.xs, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border.default,
            }}>
              <Text style={[type.footnote, { color: colors.text.secondary }]}>{token}</Text>
              <Text style={[type[token], { color: colors.text.primary }]}>{example}</Text>
            </View>
          ))}
        </CatalogSection>

        <CatalogSection title="Botões">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
            <Button label="Bater ponto" loading={loading} onPress={() => setAction('Bater ponto acionado.')} />
            <Button label="Convidar" variant="secondary" onPress={() => setAction('Convidar acionado.')} />
            <Button label="Cancelar" variant="link" onPress={() => setAction('Cancelar acionado.')} />
            <Button label="Remover" variant="danger" onPress={() => setAction('Remover acionado.')} />
            <Button label="Indisponível" variant="secondary" disabled onPress={() => {}} />
          </View>
          <Button
            label={loading ? 'Parar carregamento' : 'Simular carregamento'}
            variant="link"
            onPress={() => setLoading((previous) => !previous)}
          />
          {action ? <Text accessibilityLiveRegion="polite" style={[type.callout, { color: colors.text.secondary }]}>{action}</Text> : null}
        </CatalogSection>

        <CatalogSection title="Status">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xxs }}>
            <StatusChip label="No horário" tone="positive" />
            <StatusChip label="Atrasado" tone="negative" />
            <StatusChip label="Sem registro" />
            <StatusChip label="Contestado" tone="warning" />
            <StatusChip label="Validado por Bruno" tone="brand" />
          </View>
        </CatalogSection>

        <CatalogSection title="Campos e seleção">
          <TextField label="Nome do grupo" defaultValue="Turma do café" />
          <PasswordField label="Senha" defaultValue="exemplo" autoComplete="off" />
          <TextField label="E-mail" placeholder="voce@exemplo.com" keyboardType="email-address" error="Informe um e-mail válido." />
          <SegmentedControl options={segments} value={segment} onChange={setSegment} />
        </CatalogSection>

        <CatalogSection title="Cartões e avatares">
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
              <Avatar name="Bruno" />
              <View style={{ flex: 1 }}>
                <Text style={[type.headline, { color: colors.text.primary }]}>Bruno</Text>
                <Text style={[type.footnote, { color: colors.text.secondary }]}>3 dias sem registro</Text>
              </View>
              <Text style={[type.count, { color: colors.text.primary }]}>4</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
              <Avatar name="Turma do café" kind="group" compact />
              <Text style={[type.callout, { color: colors.text.primary, flex: 1 }]}>Turma do café</Text>
            </View>
          </Card>
          <View style={{ backgroundColor: colors.bg.brand, borderRadius: radius.md, padding: space.sm }}>
            <Text style={[type.headline, { color: colors.text.onBrand }]}>Quem atrasar mais paga uma Coca</Text>
          </View>
        </CatalogSection>

        <CatalogSection title="Carregando, vazio e erro">
          <Card>
            <Text accessibilityRole="header" style={[type.label, { color: colors.text.secondary }]}>Carregando grupos</Text>
            <Skeleton width="65%" />
            <Skeleton width="40%" />
          </Card>
          <EmptyState
            title="Nenhum grupo por aqui"
            message="Crie um grupo ou entre com um convite para começar."
            primaryAction={{ label: 'Criar grupo', onPress: () => setAction('Criar grupo acionado.') }}
            secondaryAction={{ label: 'Entrar num grupo', onPress: () => setAction('Entrar num grupo acionado.') }}
          />
          <InlineError message="Não foi possível carregar seus grupos. Tente novamente." />
        </CatalogSection>
      </ScrollView>
    </SafeAreaView>
  );
}

function CatalogSection({ title, children }: PropsWithChildren<{ title: string }>) {
  const { colors, space, type } = useTheme();

  return (
    <View style={{ gap: space.sm }}>
      <Text accessibilityRole="header" style={[type.title3, { color: colors.text.primary }]}>{title}</Text>
      {children}
    </View>
  );
}
