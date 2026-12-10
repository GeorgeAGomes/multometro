import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandMark } from '../../src/components/BrandMark';
import { Button } from '../../src/components/Button';
import { HeroCard } from '../../src/components/HeroCard';
import { ListRow } from '../../src/components/ListRow';
import { useTheme } from '../../src/theme/ThemeProvider';

const examples = [
  { icon: 'barbell-outline', title: 'Quem mais vai à academia?', subtitle: 'Mais check-ins no mês vence' },
  { icon: 'time-outline', title: 'Quem mais atrasa no trabalho?', subtitle: 'Quem atrasar mais paga uma Coca' },
  { icon: 'qr-code-outline', title: 'Check-in com QR de um amigo', subtitle: 'Só vale se alguém estava junto' },
] as const;

export default function WelcomeScreen() {
  const router = useRouter();
  const { layout, space } = useTheme();

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{
        flexGrow: 1, width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center',
        paddingHorizontal: layout.screenPadding, paddingTop: space.md, paddingBottom: space.md,
      }}>
        <View style={{ gap: space.xl }}>
          <BrandMark />
          <View style={{ gap: space.md }}>
            <HeroCard
              title="Cada turma tem seu combinado."
              description="Monte um desafio com seus amigos, registre no dia a dia e veja quem paga a Coca no fim do mês."
            />
            {examples.map((example) => <ListRow key={example.icon} {...example} />)}
          </View>
        </View>

        <View style={{ marginTop: 'auto', paddingTop: space.xl, gap: space.xs }}>
          <Button
            label="Criar minha conta"
            onPress={() => router.push({ pathname: '/entrar', params: { modo: 'cadastro' } })}
          />
          <Button
            label="Já tenho conta"
            variant="secondary"
            onPress={() => router.push({ pathname: '/entrar', params: { modo: 'login' } })}
          />
          {__DEV__ ? (
            <Button label="Catálogo de componentes" variant="link" onPress={() => router.push('/_catalogo')} />
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
