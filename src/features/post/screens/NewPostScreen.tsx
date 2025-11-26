/**
 * New Post Screen
 * Allows users to create notes or long-form content with optional images
 * Supports content type selection and S3 image uploads
 */

import React, { useState } from 'react';
import {
    View,
    StyleSheet,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Alert,
    Image,
} from 'react-native';
import {
    TextInput,
    Button,
    Text,
    SegmentedButtons,
    IconButton,
} from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '@theme/ThemeProvider';
import { useAuthStore } from '@features/auth/store/authStore';
import { getCredentials } from '@core/storage/SecureStorage';
import { publishNote, publishLongForm } from '@core/nostr/EventPublisher';
import { uploadImageToS3, isS3Configured } from '@core/s3/S3Service';
import { ContentType } from '@types/app';

export const NewPostScreen: React.FC = () => {
    const { t } = useTranslation();
    const navigation = useNavigation();
    const { theme } = useTheme();
    const { publicKey } = useAuthStore();

    const [contentType, setContentType] = useState<ContentType>('note');
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [imageUri, setImageUri] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    /**
     * Pick image from library
     */
    const handlePickImage = async () => {
        try {
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (status !== 'granted') {
                Alert.alert(
                    t('common.error'),
                    'Camera roll permission is required'
                );
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [16, 9],
                quality: 0.8,
            });

            if (!result.canceled && result.assets[0]) {
                setImageUri(result.assets[0].uri);
            }
        } catch (error) {
            console.error('Image picker error:', error);
            Alert.alert(t('common.error'), t('errors.unknown_error'));
        }
    };

    /**
     * Remove selected image
     */
    const handleRemoveImage = () => {
        setImageUri(null);
    };

    /**
     * Publish post
     */
    const handlePublish = async () => {
        // Validation
        if (contentType === 'longform' && !title.trim()) {
            Alert.alert(t('common.error'), t('post.enter_title'));
            return;
        }

        if (!content.trim()) {
            Alert.alert(t('common.error'), t('post.enter_content'));
            return;
        }

        setIsLoading(true);

        try {
            // Get credentials
            const credentials = await getCredentials();
            if (!credentials.privateKey || !credentials.publicKey) {
                throw new Error('No credentials found');
            }

            let imageUrl: string | undefined;

            // Upload image if selected
            if (imageUri) {
                if (!isS3Configured()) {
                    Alert.alert(
                        t('common.error'),
                        t('errors.s3_not_configured')
                    );
                    setIsLoading(false);
                    return;
                }

                try {
                    imageUrl = await uploadImageToS3(imageUri);
                } catch (error) {
                    console.error('Image upload error:', error);
                    Alert.alert(t('common.error'), t('post.image_upload_failed'));
                    setIsLoading(false);
                    return;
                }
            }

            // Build content with image
            let finalContent = content;
            if (imageUrl) {
                finalContent = `${content}\n\n${imageUrl}`;
            }

            // Publish based on content type
            if (contentType === 'note') {
                await publishNote(
                    finalContent,
                    credentials.privateKey,
                    credentials.publicKey
                );
            } else {
                await publishLongForm(
                    title,
                    finalContent,
                    credentials.privateKey,
                    credentials.publicKey
                );
            }

            Alert.alert(t('common.success'), t('post.published'));
            navigation.goBack();
        } catch (error) {
            console.error('Publish error:', error);
            Alert.alert(t('common.error'), t('post.publish_failed'));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: theme.colors.background }]}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.content}>
                    {/* Content Type Selector */}
                    <View style={styles.section}>
                        <Text
                            variant="labelLarge"
                            style={[styles.label, { color: theme.colors.text }]}
                        >
                            {t('post.select_type')}
                        </Text>
                        <SegmentedButtons
                            value={contentType}
                            onValueChange={(value) => setContentType(value as ContentType)}
                            buttons={[
                                {
                                    value: 'note',
                                    label: t('post.note'),
                                    icon: 'text-short',
                                },
                                {
                                    value: 'longform',
                                    label: t('post.longform'),
                                    icon: 'text-long',
                                },
                            ]}
                        />
                    </View>

                    {/* Title (for longform only) */}
                    {contentType === 'longform' && (
                        <TextInput
                            label={t('post.title')}
                            value={title}
                            onChangeText={setTitle}
                            mode="outlined"
                            style={styles.input}
                        />
                    )}

                    {/* Content */}
                    <TextInput
                        label={t('post.content')}
                        value={content}
                        onChangeText={setContent}
                        mode="outlined"
                        multiline
                        numberOfLines={contentType === 'note' ? 6 : 12}
                        style={styles.contentInput}
                        placeholder={t('post.whats_on_your_mind')}
                    />

                    {/* Image Preview */}
                    {imageUri && (
                        <View style={styles.imageContainer}>
                            <Image
                                source={{ uri: imageUri }}
                                style={styles.imagePreview}
                                resizeMode="cover"
                            />
                            <IconButton
                                icon="close-circle"
                                size={24}
                                onPress={handleRemoveImage}
                                style={styles.removeImageButton}
                            />
                        </View>
                    )}

                    {/* Image Button */}
                    <Button
                        mode="outlined"
                        onPress={handlePickImage}
                        icon="image-plus"
                        style={styles.imageButton}
                        disabled={!!imageUri}
                    >
                        {imageUri ? t('post.remove_image') : t('post.add_image')}
                    </Button>

                    {/* Publish Button */}
                    <Button
                        mode="contained"
                        onPress={handlePublish}
                        loading={isLoading}
                        disabled={isLoading}
                        icon="send"
                        style={styles.publishButton}
                    >
                        {t('post.publish')}
                    </Button>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
    },
    content: {
        flex: 1,
        padding: 16,
    },
    section: {
        marginBottom: 16,
    },
    label: {
        marginBottom: 8,
        fontWeight: '600',
    },
    input: {
        marginBottom: 16,
    },
    contentInput: {
        marginBottom: 16,
    },
    imageContainer: {
        position: 'relative',
        marginBottom: 16,
    },
    imagePreview: {
        width: '100%',
        height: 200,
        borderRadius: 12,
    },
    removeImageButton: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    imageButton: {
        marginBottom: 16,
    },
    publishButton: {
        paddingVertical: 6,
    },
});
