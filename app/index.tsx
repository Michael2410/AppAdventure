import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { signOut } from 'firebase/auth';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Animated,
    Dimensions,
    ImageBackground,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import AdventureCard from '../src/components/AdventureCard';
import { auth } from '../src/config/firebase';
import { BorderRadius, Colors, FontSize, FontWeight, Spacing } from '../src/constants/theme';
import { useAdventureStore } from '../src/store/useAdventureStore';
import { useAuthStore } from '../src/store/useAuthStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function HomeScreen() {
    const { user, isLoading: authLoading } = useAuthStore();
    const {
        adventures,
        isLoading: dataLoading,
        getPlannedAdventures,
        getLivedAdventures,
    } = useAdventureStore();

    const [refreshing, setRefreshing] = useState(false);
    const [activeFilter, setActiveFilter] = useState<'all' | 'planned' | 'lived'>('all');
    const heroAnim = useRef(new Animated.Value(0)).current;
    const fabAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (!authLoading && !user) {
            router.replace('/login');
        }
    }, [authLoading, user]);

    useEffect(() => {
        Animated.parallel([
            Animated.spring(heroAnim, {
                toValue: 1,
                friction: 6,
                useNativeDriver: true,
            }),
            Animated.spring(fabAnim, {
                toValue: 1,
                friction: 5,
                delay: 500,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        setTimeout(() => setRefreshing(false), 1000);
    };

    const handleLogout = async () => {
        await signOut(auth);
    };

    if (authLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={styles.loadingText}>Cargando...</Text>
            </View>
        );
    }

    if (!user) return null;

    const planned = getPlannedAdventures();
    const lived = getLivedAdventures();

    const filteredAdventures =
        activeFilter === 'all'
            ? adventures
            : activeFilter === 'planned'
                ? planned
                : lived;

    return (
        <View style={styles.container}>
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={[Colors.primary]}
                        tintColor={Colors.primary}
                    />
                }
            >
                {/* Hero image with overlay */}
                <Animated.View
                    style={[
                        styles.heroWrapper,
                        {
                            opacity: heroAnim,
                            transform: [
                                {
                                    translateY: heroAnim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: [-20, 0],
                                    }),
                                },
                            ],
                        },
                    ]}
                >
                    <ImageBackground
                        source={require('../assets/images/Fondo02.jpeg')}
                        style={styles.heroImage}
                        resizeMode="cover"
                        imageStyle={styles.heroImageInner}
                    >
                        <View style={styles.heroOverlay} />
                        <View style={styles.heroContent}>
                            <View style={styles.heroTopBar}>
                                <Text style={styles.heroEmoji}>💕</Text>
                                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                                    <Ionicons name="log-out-outline" size={18} color="rgba(255,255,255,0.8)" />
                                </TouchableOpacity>
                            </View>
                            <Text style={styles.heroTitle}>Nuestras{'\n'}Aventuras</Text>
                            <Text style={styles.heroSubtitle}>
                                Cada momento juntos es una aventura que vale la pena recordar ✨
                            </Text>
                        </View>
                    </ImageBackground>
                </Animated.View>

                {/* Summary Cards — only Pendientes and Vividas */}
                <View style={styles.summaryContainer}>
                    <View style={styles.summaryCard}>
                        <View style={[styles.summaryIconWrap, { backgroundColor: '#EDE9FE' }]}>
                            <Ionicons name="compass" size={22} color={Colors.accent} />
                        </View>
                        <View style={styles.summaryTextWrap}>
                            <Text style={styles.summaryNumber}>{planned.length}</Text>
                            <Text style={styles.summaryLabel}>Pendientes</Text>
                        </View>
                    </View>

                    <View style={styles.summaryCard}>
                        <View style={[styles.summaryIconWrap, { backgroundColor: Colors.primarySoft }]}>
                            <Ionicons name="heart" size={22} color={Colors.primary} />
                        </View>
                        <View style={styles.summaryTextWrap}>
                            <Text style={styles.summaryNumber}>{lived.length}</Text>
                            <Text style={styles.summaryLabel}>Vividas</Text>
                        </View>
                    </View>
                </View>

                {/* Filter pills */}
                <View style={styles.filterContainer}>
                    {(['all', 'planned', 'lived'] as const).map((filter) => {
                        const isActive = activeFilter === filter;
                        return (
                            <TouchableOpacity
                                key={filter}
                                style={[
                                    styles.filterPill,
                                    isActive && styles.filterPillActive,
                                ]}
                                onPress={() => setActiveFilter(filter)}
                            >
                                <Text
                                    style={[
                                        styles.filterPillText,
                                        isActive && styles.filterPillTextActive,
                                    ]}
                                >
                                    {filter === 'all' ? 'Todas' : filter === 'planned' ? '🧭 Planeadas' : '❤️ Vividas'}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* Adventures List */}
                <View style={styles.listSection}>
                    <Text style={styles.listTitle}>
                        {filteredAdventures.length} aventura
                        {filteredAdventures.length !== 1 ? 's' : ''}
                    </Text>

                    {dataLoading ? (
                        <View style={styles.emptyState}>
                            <ActivityIndicator size="large" color={Colors.primary} />
                        </View>
                    ) : filteredAdventures.length === 0 ? (
                        <View style={styles.emptyState}>
                            <View style={styles.emptyIllustration}>
                                <Text style={styles.emptyEmoji}>🌟</Text>
                            </View>
                            <Text style={styles.emptyTitle}>¡Tu primera aventura te espera!</Text>
                            <Text style={styles.emptySubtitle}>
                                Toca el botón + para empezar a planear algo increíble juntos
                            </Text>
                        </View>
                    ) : (
                        filteredAdventures.map((adventure, index) => (
                            <AdventureCard
                                key={adventure.id}
                                adventure={adventure}
                                index={index}
                                onPress={() => router.push(`/adventure/${adventure.id}`)}
                            />
                        ))
                    )}
                </View>
            </ScrollView>

            {/* FAB - New Adventure */}
            <Animated.View
                style={[
                    styles.fabContainer,
                    {
                        transform: [{ scale: fabAnim }],
                    },
                ]}
            >
                <TouchableOpacity
                    style={styles.fab}
                    onPress={() => router.push('/adventure/new')}
                    activeOpacity={0.85}
                >
                    <View style={styles.fabIconWrap}>
                        <Ionicons name="add" size={24} color="#fff" />
                    </View>
                    <Text style={styles.fabText}>Nueva Aventura</Text>
                </TouchableOpacity>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.background,
        gap: Spacing.md,
    },
    loadingText: {
        fontSize: FontSize.md,
        color: Colors.textMuted,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 120,
    },

    // ====== Hero with image ======
    heroWrapper: {
        marginBottom: Spacing.xxl,
    },
    heroImage: {
        width: '100%',
        height: 280,
        justifyContent: 'flex-end',
    },
    heroImageInner: {
        borderBottomLeftRadius: BorderRadius.xxl,
        borderBottomRightRadius: BorderRadius.xxl,
    },
    heroOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(20, 5, 30, 0.45)',
        borderBottomLeftRadius: BorderRadius.xxl,
        borderBottomRightRadius: BorderRadius.xxl,
    },
    heroContent: {
        padding: Spacing.xxl,
        paddingTop: 60,
    },
    heroTopBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    heroEmoji: {
        fontSize: 28,
    },
    logoutBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.15)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    heroTitle: {
        fontSize: 34,
        fontWeight: FontWeight.extrabold,
        color: '#fff',
        lineHeight: 40,
        marginBottom: Spacing.sm,
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 6,
    },
    heroSubtitle: {
        fontSize: FontSize.sm,
        color: 'rgba(255,255,255,0.85)',
        lineHeight: 20,
    },

    // ====== Summary Cards ======
    summaryContainer: {
        flexDirection: 'row',
        paddingHorizontal: Spacing.xxl,
        gap: Spacing.md,
        marginTop: -28,
        marginBottom: Spacing.xxl,
    },
    summaryCard: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.xl,
        padding: Spacing.lg,
        gap: Spacing.md,
        borderWidth: 1,
        borderColor: Colors.border,
        shadowColor: 'rgba(0,0,0,0.08)',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 1,
        shadowRadius: 16,
        elevation: 4,
    },
    summaryIconWrap: {
        width: 44,
        height: 44,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    summaryTextWrap: {
        flex: 1,
    },
    summaryNumber: {
        fontSize: FontSize.xxl,
        fontWeight: FontWeight.extrabold,
        color: Colors.text,
        lineHeight: 28,
    },
    summaryLabel: {
        fontSize: FontSize.xs,
        color: Colors.textMuted,
        marginTop: 1,
    },

    // ====== Filters ======
    filterContainer: {
        flexDirection: 'row',
        paddingHorizontal: Spacing.xxl,
        gap: Spacing.sm,
        marginBottom: Spacing.xxl,
    },
    filterPill: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm + 2,
        borderRadius: BorderRadius.full,
        backgroundColor: Colors.surface,
        borderWidth: 1.5,
        borderColor: Colors.border,
    },
    filterPillActive: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
        shadowColor: Colors.primaryDark,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 3,
    },
    filterPillText: {
        fontSize: FontSize.sm,
        fontWeight: FontWeight.semibold,
        color: Colors.textSecondary,
    },
    filterPillTextActive: {
        color: '#fff',
    },

    // ====== List ======
    listSection: {
        paddingHorizontal: Spacing.xxl,
    },
    listTitle: {
        fontSize: FontSize.xs,
        fontWeight: FontWeight.bold,
        color: Colors.textMuted,
        marginBottom: Spacing.lg,
        textTransform: 'uppercase',
        letterSpacing: 1.5,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: Spacing.huge,
        gap: Spacing.md,
    },
    emptyIllustration: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.primarySoft,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.sm,
    },
    emptyEmoji: {
        fontSize: 36,
    },
    emptyTitle: {
        fontSize: FontSize.xl,
        fontWeight: FontWeight.bold,
        color: Colors.text,
        textAlign: 'center',
    },
    emptySubtitle: {
        fontSize: FontSize.md,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
        paddingHorizontal: Spacing.xxl,
    },

    // ====== FAB ======
    fabContainer: {
        position: 'absolute',
        bottom: 28,
        left: Spacing.xxl,
        right: Spacing.xxl,
    },
    fab: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.sm,
        backgroundColor: Colors.primary,
        borderRadius: BorderRadius.full,
        paddingVertical: Spacing.lg,
        shadowColor: Colors.primaryDark,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.5,
        shadowRadius: 16,
        elevation: 8,
    },
    fabIconWrap: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    fabText: {
        fontSize: FontSize.lg,
        fontWeight: FontWeight.bold,
        color: '#fff',
    },
});
