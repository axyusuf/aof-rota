import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { CloudOff, X } from 'lucide-react-native';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button, Card, EmptyState, FormTextField, Screen, ScreenHeader, Text } from '@/components/ui';
import { authSchema, type AuthForm } from '@/schemas/forms';
import { signIn, signUp } from '@/services/supabase/auth';
import { isSupabaseConfigured } from '@/services/supabase/client';
import { space } from '@/theme/tokens';

export default function AccountScreen() {
  const { t } = useTranslation();
  const [mode, setMode] = useState<'signIn' | 'signUp'>('signIn');
  const [message, setMessage] = useState<{ tone: 'danger' | 'success'; text: string } | null>(null);
  const { control, handleSubmit, formState } = useForm<AuthForm>({
    resolver: zodResolver(authSchema),
    defaultValues: { email: '', password: '' },
  });

  const close = () => (router.canGoBack() ? router.back() : router.replace('/profile'));
  const onSubmit = handleSubmit(async ({ email, password }) => {
    setMessage(null);
    try {
      if (mode === 'signIn') {
        await signIn(email, password);
        close();
      } else {
        const needsConfirm = await signUp(email, password);
        if (needsConfirm) setMessage({ tone: 'success', text: t('auth.checkEmail') });
        else close();
      }
    } catch (e) {
      setMessage({ tone: 'danger', text: e instanceof Error && e.message ? e.message : t('errors.generic') });
    }
  });

  if (!isSupabaseConfigured) {
    return (
      <Screen header={<ScreenHeader title={t('auth.title')} backIcon={X} onBack={close} />}>
        <EmptyState icon={CloudOff} title={t('profile.accountCloudOff')} body={t('auth.notConfigured')} />
      </Screen>
    );
  }

  return (
    <Screen
      keyboard
      header={<ScreenHeader title={t('auth.title')} backIcon={X} onBack={close} />}
      footer={
        <View style={styles.footer}>
          <Button
            label={mode === 'signIn' ? t('auth.signIn') : t('auth.signUp')}
            onPress={onSubmit}
            loading={formState.isSubmitting}
            fullWidth
          />
          <Button
            label={mode === 'signIn' ? t('auth.switchToSignUp') : t('auth.switchToSignIn')}
            variant="ghost"
            size="sm"
            onPress={() => setMode(mode === 'signIn' ? 'signUp' : 'signIn')}
            style={styles.switch}
          />
        </View>
      }
    >
      <Text variant="body" color="textSecondary">
        {t('auth.body')}
      </Text>
      <View style={styles.form}>
        <FormTextField control={control} name="email" label={t('auth.email')} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
        <FormTextField
          control={control}
          name="password"
          label={t('auth.password')}
          secureTextEntry
          autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'}
        />
      </View>
      {message ? (
        <Card>
          <Text variant="caption" color={message.tone}>
            {message.text}
          </Text>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.xl },
  footer: { gap: space.xs },
  switch: { alignSelf: 'center' },
});
