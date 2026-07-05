import { Redirect } from 'expo-router';

/** Deep-link alias — wizard lives in Ayarlar tab */
export default function KeyboardSetupScreen() {
  return <Redirect href="/(user)/more" />;
}
