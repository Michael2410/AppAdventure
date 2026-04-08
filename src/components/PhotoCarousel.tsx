import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { BorderRadius, Colors, FontSize, Spacing } from '../../src/constants/theme';

interface PhotoCarouselProps {
    photos: string[];
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const THUMB_SIZE = 90;

export default function PhotoCarousel({ photos }: PhotoCarouselProps) {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
        }).start();
    }, []);

    if (photos.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>📷 Sin fotos aún</Text>
            </View>
        );
    }

    return (
        <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
            {/* Thumbnail grid */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.thumbRow}
            >
                {photos.map((url, index) => (
                    <TouchableOpacity
                        key={index}
                        style={styles.thumbWrap}
                        onPress={() => setSelectedPhoto(url)}
                        activeOpacity={0.8}
                    >
                        <Image
                            source={{ uri: url }}
                            style={styles.thumbImage}
                            resizeMode="cover"
                        />
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Fullscreen modal */}
            <Modal
                visible={!!selectedPhoto}
                transparent
                animationType="fade"
                onRequestClose={() => setSelectedPhoto(null)}
            >
                <View style={styles.modalContainer}>
                    {/* Close button */}
                    <TouchableOpacity
                        style={styles.closeBtn}
                        onPress={() => setSelectedPhoto(null)}
                    >
                        <Ionicons name="close" size={28} color="#fff" />
                    </TouchableOpacity>

                    {/* Full image — centered */}
                    {selectedPhoto && (
                        <Image
                            source={{ uri: selectedPhoto }}
                            style={styles.fullImage}
                            resizeMode="contain"
                        />
                    )}

                    {/* Bottom thumbnails for switching */}
                    {photos.length > 1 && (
                        <View style={styles.modalThumbContainer}>
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.modalThumbRow}
                            >
                                {photos.map((url, index) => (
                                    <TouchableOpacity
                                        key={index}
                                        onPress={() => setSelectedPhoto(url)}
                                        style={[
                                            styles.modalThumb,
                                            selectedPhoto === url && styles.modalThumbActive,
                                        ]}
                                    >
                                        <Image
                                            source={{ uri: url }}
                                            style={styles.modalThumbImage}
                                            resizeMode="cover"
                                        />
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    )}
                </View>
            </Modal>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: Spacing.lg,
    },
    thumbRow: {
        flexDirection: 'row',
        gap: Spacing.sm,
    },
    thumbWrap: {
        width: THUMB_SIZE,
        height: THUMB_SIZE,
        borderRadius: BorderRadius.lg,
        overflow: 'hidden',
    },
    thumbImage: {
        width: '100%',
        height: '100%',
    },
    // Fullscreen modal — photo centered
    modalContainer: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.95)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    closeBtn: {
        position: 'absolute',
        top: 50,
        right: 20,
        zIndex: 10,
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.15)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    fullImage: {
        width: SCREEN_WIDTH - 24,
        height: SCREEN_HEIGHT * 0.65,
    },
    modalThumbContainer: {
        position: 'absolute',
        bottom: 36,
        left: 0,
        right: 0,
    },
    modalThumbRow: {
        flexDirection: 'row',
        gap: Spacing.sm,
        paddingHorizontal: Spacing.xxl,
        justifyContent: 'center',
    },
    modalThumb: {
        width: 52,
        height: 52,
        borderRadius: BorderRadius.md,
        overflow: 'hidden',
        borderWidth: 2,
        borderColor: 'transparent',
        opacity: 0.5,
    },
    modalThumbActive: {
        borderColor: Colors.primary,
        opacity: 1,
    },
    modalThumbImage: {
        width: '100%',
        height: '100%',
    },
    emptyContainer: {
        height: 120,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.primarySoft,
        borderRadius: BorderRadius.xl,
        marginBottom: Spacing.lg,
    },
    emptyText: {
        fontSize: FontSize.md,
        color: Colors.textMuted,
    },
});
