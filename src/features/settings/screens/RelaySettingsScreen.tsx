/**
 * Relay Settings Screen
 * Manage Nostr relay connections - add, remove, view status
 */

import React, { useEffect, useState } from 'react';
import {
    View,
    StyleSheet,
    ScrollView,
    Alert,
} from 'react-native';
import { List, FAB, TextInput, Dialog, Portal, Button, Badge, Text } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@theme/ThemeProvider';
import { useSettingsStore } from '../store/settingsStore';
import RelayManager from '@core/nostr/RelayManager';
import { RelayInfo, RelayStatus } from '../../../types/nostr';
import { isValidWebSocketUrl } from '@utils/validation';

export const RelaySettingsScreen: React.FC = () => {
    const { t } = useTranslation();
    const { theme } = useTheme();
    const { relays, relayInfo, setRelayInfo, addRelay, removeRelay } = useSettingsStore();

    const [dialogVisible, setDialogVisible] = useState(false);
    const [newRelayUrl, setNewRelayUrl] = useState('');

    /**
     * Load relay information
     */
    useEffect(() => {
        const loadRelayInfo = () => {
            const relayManager = RelayManager.getInstance();
            const info = relayManager.getRelayInfo();
            setRelayInfo(info);
        };

        // Initial load
        loadRelayInfo();

        // Refresh every 5 seconds
        const interval = setInterval(loadRelayInfo, 5000);

        return () => clearInterval(interval);
    }, [setRelayInfo]);

    /**
     * Get status color
     */
    const getStatusColor = (status: RelayStatus): string => {
        switch (status) {
            case RelayStatus.Connected:
                return theme.colors.success;
            case RelayStatus.Connecting:
                return theme.colors.warning;
            case RelayStatus.Disconnected:
                return theme.colors.textTertiary;
            case RelayStatus.Error:
                return theme.colors.error;
            default:
                return theme.colors.textSecondary;
        }
    };

    /**
     * Get status label
     */
    const getStatusLabel = (status: RelayStatus): string => {
        switch (status) {
            case RelayStatus.Connected:
                return t('settings.connected');
            case RelayStatus.Connecting:
                return t('settings.connecting');
            case RelayStatus.Disconnected:
                return t('settings.disconnected');
            case RelayStatus.Error:
                return t('common.error');
            default:
                return '';
        }
    };

    /**
     * Handle add relay
     */
    const handleAddRelay = async () => {
        const url = newRelayUrl.trim();

        // Validate URL
        if (!url) {
            Alert.alert(t('common.error'), t('settings.relay_url'));
            return;
        }

        if (!isValidWebSocketUrl(url)) {
            Alert.alert(t('common.error'), t('settings.invalid_relay_url'));
            return;
        }

        // Check if already exists
        if (relays.includes(url)) {
            Alert.alert(t('common.error'), 'Relay already added');
            return;
        }

        try {
            const relayManager = RelayManager.getInstance();
            await relayManager.addRelay(url);

            addRelay(url);
            setNewRelayUrl('');
            setDialogVisible(false);

            Alert.alert(t('common.success'), t('settings.relay_added'));
        } catch (error) {
            console.error('Failed to add relay:', error);
            Alert.alert(t('common.error'), t('errors.relay_connection_failed'));
        }
    };

    /**
     * Handle remove relay
     */
    const handleRemoveRelay = (url: string) => {
        Alert.alert(
            t('settings.remove_relay'),
            url,
            [
                {
                    text: t('common.cancel'),
                    style: 'cancel',
                },
                {
                    text: t('common.delete'),
                    style: 'destructive',
                    onPress: () => {
                        const relayManager = RelayManager.getInstance();
                        relayManager.removeRelay(url);
                        removeRelay(url);
                        Alert.alert(t('common.success'), t('settings.relay_removed'));
                    },
                },
            ]
        );
    };

    /**
     * Find relay info by URL
     */
    const getRelayInfo = (url: string): RelayInfo | undefined => {
        return relayInfo.find((info) => info.url === url);
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <ScrollView>
                <List.Section>
                    <List.Subheader>{t('settings.relays')}</List.Subheader>

                    {relays.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <Text style={{ color: theme.colors.textSecondary }}>
                                {t('errors.no_relays_connected')}
                            </Text>
                        </View>
                    ) : (
                        relays.map((url) => {
                            const info = getRelayInfo(url);
                            const status = info?.status || RelayStatus.Disconnected;

                            return (
                                <List.Item
                                    key={url}
                                    title={url}
                                    description={getStatusLabel(status)}
                                    left={(props) => (
                                        <List.Icon
                                            {...props}
                                            icon="server-network"
                                            color={getStatusColor(status)}
                                        />
                                    )}
                                    right={(props) => (
                                        <View style={styles.itemRight}>
                                            <Badge
                                                style={{
                                                    backgroundColor: getStatusColor(status),
                                                    marginRight: 8,
                                                }}
                                            />
                                            <List.Icon
                                                {...props}
                                                icon="delete"
                                                color={theme.colors.error}
                                                onPress={() => handleRemoveRelay(url)}
                                            />
                                        </View>
                                    )}
                                />
                            );
                        })
                    )}
                </List.Section>
            </ScrollView>

            {/* Add Relay FAB */}
            <FAB
                icon="plus"
                style={[styles.fab, { backgroundColor: theme.colors.primary }]}
                onPress={() => setDialogVisible(true)}
            />

            {/* Add Relay Dialog */}
            <Portal>
                <Dialog visible={dialogVisible} onDismiss={() => setDialogVisible(false)}>
                    <Dialog.Title>{t('settings.add_relay')}</Dialog.Title>
                    <Dialog.Content>
                        <TextInput
                            label={t('settings.relay_url')}
                            value={newRelayUrl}
                            onChangeText={setNewRelayUrl}
                            mode="outlined"
                            placeholder="wss://relay.example.com"
                            autoCapitalize="none"
                            autoCorrect={false}
                        />
                    </Dialog.Content>
                    <Dialog.Actions>
                        <Button onPress={() => setDialogVisible(false)}>
                            {t('common.cancel')}
                        </Button>
                        <Button onPress={handleAddRelay}>
                            {t('common.save')}
                        </Button>
                    </Dialog.Actions>
                </Dialog>
            </Portal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    emptyContainer: {
        padding: 32,
        alignItems: 'center',
    },
    itemRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    fab: {
        position: 'absolute',
        right: 16,
        bottom: 16,
    },
});
