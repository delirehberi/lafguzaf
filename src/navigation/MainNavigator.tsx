/**
 * Main Navigator
 * Navigation for authenticated users with bottom tab navigation
 * Includes Feed, Profile, and Settings tabs
 */

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@theme/ThemeProvider';

import { FeedScreen } from '@features/feed/screens/FeedScreen';
import { ProfileScreen } from '@features/profile/screens/ProfileScreen';
import { SettingsScreen } from '@features/settings/screens/SettingsScreen';
import { NewPostScreen } from '@features/post/screens/NewPostScreen';
import { EditProfileScreen } from '@features/profile/screens/EditProfileScreen';
import { RelaySettingsScreen } from '@features/settings/screens/RelaySettingsScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

/**
 * Feed Stack Navigator
 */
const FeedStack = () => {
    const { t } = useTranslation();

    return (
        <Stack.Navigator>
            <Stack.Screen
                name="FeedMain"
                component={FeedScreen}
                options={{ title: t('feed.title') }}
            />
            <Stack.Screen
                name="NewPost"
                component={NewPostScreen}
                options={{ title: t('post.new_post') }}
            />
        </Stack.Navigator>
    );
};

/**
 * Profile Stack Navigator
 */
const ProfileStack = () => {
    const { t } = useTranslation();

    return (
        <Stack.Navigator>
            <Stack.Screen
                name="ProfileMain"
                component={ProfileScreen}
                options={{ title: t('profile.title') }}
            />
            <Stack.Screen
                name="EditProfile"
                component={EditProfileScreen}
                options={{ title: t('profile.edit_profile') }}
            />
        </Stack.Navigator>
    );
};

/**
 * Settings Stack Navigator
 */
const SettingsStack = () => {
    const { t } = useTranslation();

    return (
        <Stack.Navigator>
            <Stack.Screen
                name="SettingsMain"
                component={SettingsScreen}
                options={{ title: t('settings.title') }}
            />
            <Stack.Screen
                name="RelaySettings"
                component={RelaySettingsScreen}
                options={{ title: t('settings.manage_relays') }}
            />
        </Stack.Navigator>
    );
};

/**
 * Main Tab Navigator
 */
export const MainNavigator: React.FC = () => {
    const { t } = useTranslation();
    const { theme } = useTheme();

    return (
        <Tab.Navigator
            screenOptions={{
                tabBarActiveTintColor: theme.colors.primary,
                tabBarInactiveTintColor: theme.colors.textSecondary,
                tabBarStyle: {
                    backgroundColor: theme.colors.card,
                    borderTopColor: theme.colors.border,
                },
                headerStyle: {
                    backgroundColor: theme.colors.card,
                },
                headerTintColor: theme.colors.text,
            }}
        >
            <Tab.Screen
                name="Feed"
                component={FeedStack}
                options={{
                    title: t('feed.title'),
                    tabBarIcon: ({ color, size }) => (
                        <MaterialCommunityIcons name="home" size={size} color={color} />
                    ),
                    headerShown: false,
                }}
            />
            <Tab.Screen
                name="Profile"
                component={ProfileStack}
                options={{
                    title: t('profile.title'),
                    tabBarIcon: ({ color, size }) => (
                        <MaterialCommunityIcons name="account" size={size} color={color} />
                    ),
                    headerShown: false,
                }}
            />
            <Tab.Screen
                name="Settings"
                component={SettingsStack}
                options={{
                    title: t('settings.title'),
                    tabBarIcon: ({ color, size }) => (
                        <MaterialCommunityIcons name="cog" size={size} color={color} />
                    ),
                    headerShown: false,
                }}
            />
        </Tab.Navigator>
    );
};
