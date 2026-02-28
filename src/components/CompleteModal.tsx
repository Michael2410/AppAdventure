import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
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
            // Upload all photos
            const uploadedUrls: string[] = [];
            for (let i = 0; i < photos.length; i++) {
                setUploadProgress(((i + 1) / photos.length) * 100);
                const url = await uploadPhoto(adventureId, photos[i], i);
                uploadedUrls.push(url);
            }

            // Mark adventure as lived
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
                        <Ionicons name="close" size={24} color={Colors.text} />
                    </TouchableOpacity>
                    <View style={styles.headerCenter}>
                        <Text style={styles.headerEmoji}>🎉</Text>
                        <Text style={styles.headerTitle}>¡Aventura vivida!</Text>
                    </View>
                    <View style={{ width: 40 }} />
                </View>

                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Adventure title */}
                    <Text style={styles.adventureTitle}>{adventureTitle}</Text>
                    <Text style={styles.subtitle}>
                        Guarda tus fotos y una nota especial para recordar este momento juntos ❤️
                    </Text>

                    {/* Photos section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>
                            📷 Fotos del recuerdo *
                        </Text>

                        <View style={styles.photoActions}>
                            <TouchableOpacity style={styles.photoBtn} onPress={handlePickPhotos}>
                                <Ionicons name="images-outline" size={22} color={Colors.primary} />
                                <Text style={styles.photoBtnText}>Galería</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.photoBtn} onPress={handleTakePhoto}>
                                <Ionicons name="camera-outline" size={22} color={Colors.primary} />
                                <Text style={styles.photoBtnText}>Cámara</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Photo previews */}
                        {photos.length > 0 && (
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                style={styles.photosScroll}
                            >
                                {photos.map((uri, index) => (
                                    <View key={index} style={styles.photoPreview}>
                                        <View style={styles.photoPlaceholder}>
                                            <Ionicons name="image" size={32} color={Colors.primaryLight} />
                                            <Text style={styles.photoNumber}>{index + 1}</Text>
                                        </View>
                                        <TouchableOpacity
                                            style={styles.removePhotoBtn}
                                            onPress={() => handleRemovePhoto(index)}
                                        >
                                            <Ionicons name="close-circle" size={22} color={Colors.error} />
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

                    {/* Final note */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>✍️ Nota del recuerdo</Text>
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
                        <Ionicons name="heart" size={20} color={Colors.textOnPrimary} />
                        <Text style={styles.saveBtnText}>Guardar recuerdo</Text>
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
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: Spacing.xxl,
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.lg,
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
    headerCenter: {
        alignItems: 'center',
    },
    headerEmoji: {
        fontSize: 28,
    },
    headerTitle: {
        fontSize: FontSize.lg,
        fontWeight: FontWeight.bold,
        color: Colors.text,
        marginTop: 2,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: Spacing.xxl,
    },
    adventureTitle: {
        fontSize: FontSize.xxl,
        fontWeight: FontWeight.extrabold,
        color: Colors.text,
        textAlign: 'center',
        marginBottom: Spacing.sm,
    },
    subtitle: {
        fontSize: FontSize.md,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: Spacing.xxxl,
    },
    section: {
        marginBottom: Spacing.xxl,
    },
    sectionTitle: {
        fontSize: FontSize.lg,
        fontWeight: FontWeight.bold,
        color: Colors.text,
        marginBottom: Spacing.md,
    },
    photoActions: {
        flexDirection: 'row',
        gap: Spacing.md,
        marginBottom: Spacing.lg,
    },
    photoBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.sm,
        padding: Spacing.lg,
        borderRadius: BorderRadius.lg,
        borderWidth: 2,
        borderColor: Colors.primaryLight,
        borderStyle: 'dashed',
        backgroundColor: Colors.primarySoft,
    },
    photoBtnText: {
        fontSize: FontSize.md,
        fontWeight: FontWeight.semibold,
        color: Colors.primary,
    },
    photosScroll: {
        marginBottom: Spacing.md,
    },
    photoPreview: {
        width: 100,
        height: 100,
        borderRadius: BorderRadius.lg,
        marginRight: Spacing.sm,
        overflow: 'hidden',
    },
    photoPlaceholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.primarySoft,
        borderRadius: BorderRadius.lg,
    },
    photoNumber: {
        fontSize: FontSize.xs,
        color: Colors.primary,
        fontWeight: FontWeight.bold,
        marginTop: 4,
    },
    removePhotoBtn: {
        position: 'absolute',
        top: 4,
        right: 4,
    },
    photoCount: {
        fontSize: FontSize.sm,
        color: Colors.textMuted,
    },
    textArea: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: Spacing.lg,
        fontSize: FontSize.md,
        color: Colors.text,
        minHeight: 120,
        lineHeight: 22,
    },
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
    bottomActions: {
        padding: Spacing.xxl,
        paddingBottom: Spacing.huge,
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
        borderRadius: BorderRadius.xl,
        paddingVertical: Spacing.lg,
        shadowColor: Colors.primaryDark,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    saveBtnDisabled: {
        opacity: 0.6,
    },
    saveBtnText: {
        fontSize: FontSize.lg,
        fontWeight: FontWeight.bold,
        color: Colors.textOnPrimary,
    },
});
