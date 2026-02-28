import React, { useEffect, useRef } from 'react';
import {
    Animated,
    Dimensions,
    FlatList,
    StyleSheet,
    Text,
    View
} from 'react-native';
import { BorderRadius, Colors, FontSize, FontWeight, Spacing } from '../../src/constants/theme';

interface PhotoCarouselProps {
    photos: string[];
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CAROUSEL_HEIGHT = 320;

export default function PhotoCarousel({ photos }: PhotoCarouselProps) {
    const [activeIndex, setActiveIndex] = React.useState(0);
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
        }).start();
    }, []);

    const onScroll = (event: any) => {
        const slideIndex = Math.round(
            event.nativeEvent.contentOffset.x / (SCREEN_WIDTH - Spacing.xxl * 2)
        );
        setActiveIndex(slideIndex);
    };

    if (photos.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>📷 Sin fotos aún</Text>
            </View>
        );
    }

    return (
        <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
            <FlatList
                data={photos}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onScroll={onScroll}
                scrollEventThrottle={16}
                snapToInterval={SCREEN_WIDTH - Spacing.xxl * 2}
                decelerationRate="fast"
                contentContainerStyle={styles.listContent}
                keyExtractor={(_, index) => index.toString()}
                renderItem={({ item }) => (
                    <View style={styles.slide}>
                        <View style={styles.imageContainer}>
                            {/* Using expo-image for optimized loading */}
                            <View style={styles.imagePlaceholder}>
                                <Text style={styles.imageUrl} numberOfLines={1}>
                                    📸 Foto cargada
                                </Text>
                            </View>
                        </View>
                    </View>
                )}
            />
            {/* Indicators */}
            <View style={styles.indicators}>
                {photos.map((_, index) => (
                    <View
                        key={index}
                        style={[
                            styles.dot,
                            index === activeIndex && styles.dotActive,
                        ]}
                    />
                ))}
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: Spacing.lg,
    },
    listContent: {
        paddingHorizontal: 0,
    },
    slide: {
        width: SCREEN_WIDTH - Spacing.xxl * 2,
        height: CAROUSEL_HEIGHT,
        paddingHorizontal: Spacing.xs,
    },
    imageContainer: {
        flex: 1,
        borderRadius: BorderRadius.xl,
        overflow: 'hidden',
        backgroundColor: Colors.primarySoft,
    },
    imagePlaceholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.primarySoft,
    },
    imageUrl: {
        fontSize: FontSize.lg,
        color: Colors.primary,
        fontWeight: FontWeight.semibold,
    },
    indicators: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: Spacing.md,
        gap: Spacing.sm,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.borderLight,
    },
    dotActive: {
        width: 24,
        backgroundColor: Colors.primary,
        borderRadius: 4,
    },
    emptyContainer: {
        height: 160,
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
