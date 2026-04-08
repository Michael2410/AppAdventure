import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { BorderRadius, Colors, FontSize, FontWeight, Spacing } from '../../src/constants/theme';
import { completeAdventure, uploadPhoto } from '../../src/services/adventureService';
import { showAlert } from '../../src/utils/alertHelper';
import { pickImages, takePhoto } from '../../src/utils/imageUtils';

interface CompleteModalProps {
    visible: boolean;
    adventureId: string;
    adventureTitle: string;
    onClose: () => void;
    onCompleted: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function CompleteModal({
    visible,
    adventureId,
    adventureTitle,
    onClose,
    onCompleted,
}: CompleteModalProps) {
    const [photos, setPhotos] = useState<string[]>([]);
    const [finalNote, setFinalNote] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    const handlePickPhotos = async () => {
        try {
            const uris = await pickImages();
            if (uris.length > 0) {
                setPhotos((prev) => [...prev, ...uris]);
            }
        } catch (error: any) {
            showAlert('Error', error.message || 'No se pudieron seleccionar las fotos');
        }
    };

    const handleTakePhoto = async () => {
        try {
            const uri = await takePhoto();
            if (uri) {
                setPhotos((prev) => [...prev, uri]);
            }
        } catch (error: any) {
            showAlert('Error', error.message || 'No se pudo tomar la foto');
        }
    };

    const handleRemovePhoto = (index: number) => {
        setPhotos((prev) => prev.filter((_, i) => i !== index));
    };

    const handleComplete = async () => {
        if (photos.length === 0) {
            showAlert(
                '📸 Fotos requeridas',
                'Agrega al menos una foto para guardar tu recuerdo ❤️'
            );
            return;
        }

        setIsUploading(true);
        try {
            const uploadedUrls: string[] = [];
            for (let i = 0; i < photos.length; i++) {
                setUploadProgress(((i + 1) / photos.length) * 100);
                const url = await uploadPhoto(adventureId, photos[i], i);
                uploadedUrls.push(url);
            }

            await completeAdventure(adventureId, {
                photos: uploadedUrls,
                finalNote,
            });

            showAlert(
                '❤️ Recuerdo guardado',
                '¡Esta aventura queda para siempre en tu álbum!',
                [{ text: 'Hermoso ✨', onPress: onCompleted }]
            );
        } catch (error: any) {
            showAlert('Error', error.message || 'Ocurrió un error al guardar');
        } finally {
            setIsUploading(false);
            setUploadProgress(0);
        }
    };

    const handleClose = () => {
        setPhotos([]);
        setFinalNote('');
        onClose();
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={handleClose}
        >
            <View style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
                        <Ionicons name="close" size={22} color={Colors.text} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Completar aventura</Text>
                    <View style={{ width: 40 }} />
                </View>

                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Hero */}
                    <View style={styles.heroSection}>
                        <View style={styles.emojiCircle}>
                            <Text style={styles.pageEmoji}>🎉</Text>
                        </View>
                        <Text style={styles.adventureTitle}>{adventureTitle}</Text>
                        <Text style={styles.subtitle}>
                            Guarda tus fotos y una nota especial para recordar este momento juntos ❤️
                        </Text>
                    </View>

                    {/* Photos section card */}
                    <View style={styles.formCard}>
                        <View style={styles.sectionHeader}>
                            <View style={[styles.sectionIconWrap, { backgroundColor: Colors.primarySoft }]}>
                                <Ionicons name="camera" size={18} color={Colors.primary} />
                            </View>
                            <Text style={styles.sectionTitle}>Fotos del recuerdo *</Text>
                        </View>

                        {/* Photo action buttons */}
                        <View style={styles.photoActions}>
                            <TouchableOpacity style={styles.photoBtn} onPress={handlePickPhotos}>
                                <View style={[styles.photoBtnIcon, { backgroundColor: Colors.primarySoft }]}>
                                    <Ionicons name="images-outline" size={20} color={Colors.primary} />
                                </View>
                                <Text style={styles.photoBtnText}>Galería</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.photoBtn} onPress={handleTakePhoto}>
                                <View style={[styles.photoBtnIcon, { backgroundColor: Colors.accentSoft }]}>
                                    <Ionicons name="camera-outline" size={20} color={Colors.accent} />
                                </View>
                                <Text style={styles.photoBtnText}>Cámara</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Photo previews */}
                        {photos.length > 0 && (
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                style={styles.photosScroll}
                                contentContainerStyle={styles.photosScrollContent}
                            >
                                {photos.map((uri, index) => (
                                    <View key={index} style={styles.photoPreview}>
                                        <Image
                                            source={{ uri }}
                                            style={styles.photoImage}
                                            resizeMode="cover"
                                        />
                                        <TouchableOpacity
                                            style={styles.removePhotoBtn}
                                            onPress={() => handleRemovePhoto(index)}
                                        >
                                            <View style={styles.removeBtnBg}>
                                                <Ionicons name="close" size={14} color="#fff" />
                                            </View>
                                        </TouchableOpacity>
                                    </View>
                                ))}
                            </ScrollView>
                        )}

                        <Text style={styles.photoCount}>
                            {photos.length} foto{photos.length !== 1 ? 's' : ''} seleccionada
                            {photos.length !== 1 ? 's' : ''}
                        </Text>
                    </View>

                    {/* Note section card */}
                    <View style={styles.formCard}>
                        <View style={styles.sectionHeader}>
                            <View style={[styles.sectionIconWrap, { backgroundColor: Colors.accentSoft }]}>
                                <Ionicons name="chatbubble-ellipses" size={18} color={Colors.accent} />
                            </View>
                            <Text style={styles.sectionTitle}>Nota del recuerdo</Text>
                        </View>

                        <TextInput
                            style={styles.textArea}
                            placeholder="¿Qué hizo especial esta aventura? Escribe lo que quieras recordar..."
                            placeholderTextColor={Colors.textMuted}
                            value={finalNote}
                            onChangeText={setFinalNote}
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                        />
                    </View>
                </ScrollView>

                {/* Upload progress */}
                {isUploading && (
                    <View style={styles.progressContainer}>
                        <ActivityIndicator size="small" color={Colors.primary} />
                        <Text style={styles.progressText}>
                            Guardando recuerdo... {Math.round(uploadProgress)}%
                        </Text>
                        <View style={styles.progressBar}>
                            <View
                                style={[styles.progressFill, { width: `${uploadProgress}%` }]}
                            />
                        </View>
                    </View>
                )}

                {/* Save button */}
                <View style={styles.bottomActions}>
                    <TouchableOpacity
                        style={[styles.saveBtn, isUploading && styles.saveBtnDisabled]}
                        onPress={handleComplete}
                        disabled={isUploading}
                    >
                        {isUploading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <>
                                <Ionicons name="heart" size={20} color="#fff" />
                                <Text style={styles.saveBtnText}>Guardar recuerdo</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    // Header
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 50,
        paddingHorizontal: Spacing.xxl,
        paddingBottom: Spacing.md,
        backgroundColor: Colors.surface,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    closeBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.borderLight,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: FontSize.xl,
        fontWeight: FontWeight.bold,
        color: Colors.text,
    },
    // Scroll
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: Spacing.xxl,
        paddingBottom: Spacing.huge,
    },
    // Hero
    heroSection: {
        alignItems: 'center',
        marginBottom: Spacing.xxl,
    },
    emojiCircle: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: Colors.primarySoft,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    pageEmoji: {
        fontSize: 32,
    },
    adventureTitle: {
        fontSize: FontSize.xxl,
        fontWeight: FontWeight.extrabold,
        color: Colors.text,
        textAlign: 'center',
        marginBottom: Spacing.sm,
    },
    subtitle: {
        fontSize: FontSize.sm,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 20,
    },
    // Form card
    formCard: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.xxl,
        padding: Spacing.xxl,
        marginBottom: Spacing.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        shadowColor: 'rgba(0,0,0,0.04)',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 1,
        shadowRadius: 24,
        elevation: 3,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        marginBottom: Spacing.lg,
    },
    sectionIconWrap: {
        width: 36,
        height: 36,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sectionTitle: {
        fontSize: FontSize.lg,
        fontWeight: FontWeight.bold,
        color: Colors.text,
    },
    // Photo actions
    photoActions: {
        flexDirection: 'row',
        gap: Spacing.md,
        marginBottom: Spacing.lg,
    },
    photoBtn: {
        flex: 1,
        alignItems: 'center',
        gap: Spacing.sm,
        padding: Spacing.lg,
        borderRadius: BorderRadius.xl,
        borderWidth: 1.5,
        borderColor: Colors.border,
        borderStyle: 'dashed',
        backgroundColor: Colors.background,
    },
    photoBtnIcon: {
        width: 44,
        height: 44,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    photoBtnText: {
        fontSize: FontSize.sm,
        fontWeight: FontWeight.semibold,
        color: Colors.textSecondary,
    },
    // Photo previews
    photosScroll: {
        marginBottom: Spacing.md,
    },
    photosScrollContent: {
        gap: Spacing.sm,
    },
    photoPreview: {
        width: 88,
        height: 88,
        borderRadius: BorderRadius.lg,
        overflow: 'hidden',
    },
    photoImage: {
        width: '100%',
        height: '100%',
    },
    removePhotoBtn: {
        position: 'absolute',
        top: 4,
        right: 4,
    },
    removeBtnBg: {
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: 'rgba(0,0,0,0.55)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    photoCount: {
        fontSize: FontSize.xs,
        color: Colors.textMuted,
    },
    // Note
    textArea: {
        backgroundColor: Colors.background,
        borderRadius: BorderRadius.lg,
        borderWidth: 1.5,
        borderColor: Colors.border,
        padding: Spacing.lg,
        fontSize: FontSize.md,
        color: Colors.text,
        minHeight: 110,
        lineHeight: 22,
    },
    // Progress
    progressContainer: {
        paddingHorizontal: Spacing.xxl,
        paddingVertical: Spacing.lg,
        backgroundColor: Colors.surface,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        alignItems: 'center',
        gap: Spacing.sm,
    },
    progressText: {
        fontSize: FontSize.sm,
        color: Colors.textSecondary,
        fontWeight: FontWeight.medium,
    },
    progressBar: {
        width: '100%',
        height: 4,
        backgroundColor: Colors.borderLight,
        borderRadius: 2,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: Colors.primary,
        borderRadius: 2,
    },
    // Bottom
    bottomActions: {
        padding: Spacing.xxl,
        paddingBottom: 36,
        backgroundColor: Colors.surface,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
    saveBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.sm,
        backgroundColor: Colors.primary,
        borderRadius: BorderRadius.full,
        height: 54,
        shadowColor: Colors.primaryDark,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 6,
    },
    saveBtnDisabled: {
        opacity: 0.6,
    },
    saveBtnText: {
        fontSize: FontSize.lg,
        fontWeight: FontWeight.bold,
        color: '#fff',
    },
});
