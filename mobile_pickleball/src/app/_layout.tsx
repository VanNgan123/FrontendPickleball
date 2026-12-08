import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Provider } from 'react-redux';

import { restoreSession } from '@/store/auth-slice';
import { useAppDispatch } from '@/store/hooks';
import { store } from '@/store';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

function RootNavigator() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(restoreSession()).finally(() => SplashScreen.hideAsync());
  }, [dispatch]);

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <RootNavigator />
    </Provider>
  );
}
