import React from 'react';
import {NavigationContainer, NavigationIndependentTree} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import Start from '@/screens/Start';
import Route from '@/navigation';

const Stack = createNativeStackNavigator();

import { UserProvider } from '@/context/UserContext';

export default function App(): React.JSX.Element {
  return (
    <UserProvider>
      <NavigationIndependentTree>
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="Start"
            screenOptions={{
              headerShown: false,
            }}>
            <Stack.Screen name="Start" component={Start} />
            <Stack.Screen name="Home" component={Route} />
          </Stack.Navigator>
        </NavigationContainer>
      </NavigationIndependentTree>
    </UserProvider>
  );
}
