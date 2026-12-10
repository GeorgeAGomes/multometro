import { Redirect, useRouter } from 'expo-router';
import { ComponentCatalog } from '../src/features/catalog/ComponentCatalog';

export default function CatalogRoute() {
  const router = useRouter();

  if (!__DEV__) return <Redirect href="/" />;

  return <ComponentCatalog onBack={() => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }} />;
}
