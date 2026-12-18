import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { colors } from '@/components/ui';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

function TabIcon({ name, color, size }: { name: IconName; color: ColorValue; size: number }) {
  return <Ionicons name={name} color={typeof color === 'string' ? color : colors.muted} size={size} />;
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: colors.brand600, headerTintColor: colors.text }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Vagas', tabBarIcon: (props) => <TabIcon name="home-outline" {...props} /> }}
      />
      <Tabs.Screen
        name="anunciar"
        options={{ title: 'Anunciar', tabBarIcon: (props) => <TabIcon name="add-circle-outline" {...props} /> }}
      />
      <Tabs.Screen
        name="conta"
        options={{ title: 'Conta', tabBarIcon: (props) => <TabIcon name="person-outline" {...props} /> }}
      />
    </Tabs>
  );
}
