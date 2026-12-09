import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import Start from '@/app/pages/Start/index.jsx';
import Route from '@/app/routes/index.jsx';

const Stack = createNativeStackNavigator();

import { UserProvider } from '@/context/UserContext';

export default function App(): React.JSX.Element {
  return (
    <UserProvider>
      <NavigationContainer independent={true}>
        <Stack.Navigator
          initialRouteName="Start"
          screenOptions={{
            headerShown: false,
          }}>
          <Stack.Screen name="Start" component={Start} />
          <Stack.Screen name="Home" component={Route} />
        </Stack.Navigator>
      </NavigationContainer>
    </UserProvider>
  );
}
