import React from 'react';
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Icon from 'react-native-vector-icons/Ionicons';

import Home from "../pages/Home";
import NewAdScreen from "../pages/NewAdScreen";
import AccountManager from "../pages/AccountManager";

const { Navigator, Screen } = createBottomTabNavigator();

export function Routes() {
    return (
        <Navigator independent={true}
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName;

                    if (route.name === 'Anúncios') {
                        iconName = focused ? 'home' : 'home-outline';
                    } else if (route.name === 'Novo anúncio') {
                        iconName = focused ? 'add-circle' : 'add-circle-outline';
                    } else if (route.name === 'Perfil') {
                        iconName = focused ? 'person' : 'person-outline';
                    }

                    return <Icon name={iconName} size={size} color={color} />;
                },
                tabBarActiveTintColor: 'green',
                tabBarInactiveTintColor: 'gray',
            })}
        >
            <Screen name="Anúncios" component={Home} />
            <Screen name="Novo anúncio" component={NewAdScreen} />
            <Screen name="Perfil" component={AccountManager} />
        </Navigator>
    );
}

export default Routes;
