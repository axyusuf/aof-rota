import { router } from 'expo-router';
import { Compass } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

import { EmptyState, Screen } from '@/components/ui';

export default function NotFoundScreen() {
  const { t } = useTranslation();
  return (
    <Screen>
      <EmptyState icon={Compass} title={t('errors.notFound')} actionLabel={t('errors.goHome')} onAction={() => router.replace('/')} />
    </Screen>
  );
}
