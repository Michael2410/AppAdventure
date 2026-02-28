import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import {
    Animated,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { BorderRadius, Colors, FontSize, FontWeight, Spacing } from '../../src/constants/theme';
import { Adventure } from '../../src/types/adventure';

interface AdventureCardProps {
    adventure: Adventure;
    onPress: () => void;
    index: number;
}

export default function AdventureCard({ adventure, onPress, index }: AdventureCardProps) {
    const slideAnim = useRef(new Animated.Value(40)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 450,
                delay: index * 80,
                useNativeDriver: true,
            }),
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 450,
                delay: index * 80,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const handlePressIn = () => {
        Animated.spring(scaleAnim, {
            toValue: 0.96,
            useNativeDriver: true,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scaleAnim, {
            toValue: 1,
            friction: 3,
            useNativeDriver: true,
        }).start();
    };

    const isLived = adventure.status === 'lived';
    const formattedDate = adventure.startDate
        ? new Date(adventure.startDate.seconds * 1000).toLocaleDateString('es-ES', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        })
        : 'Sin fecha';

    return (
        <Animated.View
            style={[
                styles.container,
                {
                    opacity: fadeAnim,
                    transform: [
                        { translateY: slideAnim },
                        { scale: scaleAnim },
                    ],
                },
            ]}
        >
            <TouchableOpacity
                onPress={onPress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                activeOpacity={1}
                style={styles.card}
            >
                {/* Left accent strip */}
                <View
                    style={[
                        styles.accentStrip,
                        { backgroundColor: isLived ? Colors.primary : Colors.accent },
                    ]}
                />

                {/* Main content */}
                <View style={styles.cardBody}>
                    {/* Top row: badge + date */}
                    <View style={styles.topRow}>
                        <View style={[styles.badge, isLived ? styles.badgeLived : styles.badgePlanned]}>
                            <Ionicons
                                name={isLived ? 'heart' : 'compass-outline'}
                                size={11}
                                color={isLived ? Colors.primary : Colors.accent}
                            />
                            <Text style={[styles.badgeText, { color: isLived ? Colors.primary : Colors.accent }]}>
                                {isLived ? 'Vivida' : 'Planeada'}
                            </Text>
                        </View>
                        <Text style={styles.dateText}>{formattedDate}</Text>
                    </View>

                    {/* Title */}
                    <Text style={styles.title} numberOfLines={1}>
                        {adventure.title || 'Sin título'}
                    </Text>

                    {/* Description */}
                    {adventure.description ? (
                        <Text style={styles.description} numberOfLines={2}>
                            {adventure.description}
                        </Text>
                    ) : null}

                    {/* Footer chips */}
                    <View style={styles.footer}>
                        {adventure.location ? (
                            <View style={styles.chip}>
                                <Ionicons name="location-outline" size={12} color={Colors.textMuted} />
                                <Text style={styles.chipText} numberOfLines={1}>
                                    {adventure.location}
                                </Text>
                            </View>
                        ) : null}

                        {adventure.budget ? (
                            <View style={[styles.chip, styles.chipGold]}>
                                <Ionicons name="wallet-outline" size={12} color={Colors.gold} />
                                <Text style={[styles.chipText, { color: Colors.gold }]}>
                                    ${adventure.budget.toLocaleString()}
                                </Text>
                            </View>
                        ) : null}

                        {isLived && adventure.photos.length > 0 ? (
                            <View style={[styles.chip, styles.chipPrimary]}>
                                <Ionicons name="images-outline" size={12} color={Colors.primary} />
                                <Text style={[styles.chipText, { color: Colors.primary }]}>
                                    {adventure.photos.length} foto{adventure.photos.length !== 1 ? 's' : ''}
                                </Text>
                            </View>
                        ) : null}
                    </View>
                </View>

                {/* Arrow */}
                <View style={styles.arrowWrap}>
                    <Ionicons
                        name="chevron-forward"
                        size={18}
                        color={Colors.textMuted}
                    />
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: Spacing.md,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'stretch',
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.xl,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: Colors.border,
        shadowColor: 'rgba(0,0,0,0.06)',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 1,
        shadowRadius: 16,
        elevation: 4,
    },
    accentStrip: {
        width: 5,
    },
    cardBody: {
        flex: 1,
        padding: Spacing.lg,
        paddingLeft: Spacing.lg,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: Spacing.sm,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.sm,
        paddingVertical: 3,
        borderRadius: BorderRadius.full,
        gap: 3,
    },
    badgePlanned: {
        backgroundColor: Colors.accentSoft,
    },
    badgeLived: {
        backgroundColor: Colors.primarySoft,
    },
    badgeText: {
        fontSize: 10,
        fontWeight: FontWeight.bold,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    dateText: {
        fontSize: FontSize.xs,
        color: Colors.textMuted,
    },
    title: {
        fontSize: FontSize.lg,
        fontWeight: FontWeight.bold,
        color: Colors.text,
        marginBottom: 4,
    },
    description: {
        fontSize: FontSize.sm,
        color: Colors.textSecondary,
        lineHeight: 19,
        marginBottom: Spacing.md,
    },
    footer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        backgroundColor: Colors.borderLight,
        paddingHorizontal: Spacing.sm,
        paddingVertical: 3,
        borderRadius: BorderRadius.full,
    },
    chipGold: {
        backgroundColor: Colors.goldLight,
    },
    chipPrimary: {
        backgroundColor: Colors.primarySoft,
    },
    chipText: {
        fontSize: 11,
        fontWeight: FontWeight.semibold,
        color: Colors.textMuted,
    },
    arrowWrap: {
        justifyContent: 'center',
        paddingRight: Spacing.md,
    },
});
