import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import CompleteModal from '../../src/components/CompleteModal';
import PhotoCarousel from '../../src/components/PhotoCarousel';
import { BorderRadius, Colors, FontSize, FontWeight, Spacing } from '../../src/constants/theme';
import { deleteAdventure } from '../../src/services/adventureService';
import { useAdventureStore } from '../../src/store/useAdventureStore';
import { showAlert } from '../../src/utils/alertHelper';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AdventureDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { getAdventureById } = useAdventureStore();
    const adventure = getAdventureById(id!);
    const [showCompleteModal, setShowCompleteModal] = useState(false);

    if (!adventure) {
        return (
            <View style={styles.notFound}>
                <Text style={styles.notFoundEmoji}>🔍</Text>
                <Text style={styles.notFoundText}>Aventura no encontrada</Text>
                <TouchableOpacity onPress={() => router.back()} style={styles.backLink}>
                    <Text style={styles.backLinkText}>Volver al inicio</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const isLived = adventure.status === 'lived';

    const formattedDate = adventure.startDate
        ? new Date(adventure.startDate.seconds * 1000).toLocaleDateString('es-ES', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        })
        : null;

    const handleDelete = () => {
        showAlert(
            '🗑 Eliminar aventura',
            '¿Estás seguro/a? Esta acción no se puede deshacer.',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Eliminar',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteAdventure(adventure.id);
                            router.back();
                        } catch (error: any) {
                            showAlert('Error', error.message);
                        }
                    },
                },
            ]
        );
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
                    <Ionicons name="arrow-back" size={22} color={Colors.text} />
                </TouchableOpacity>
                <View style={styles.headerActions}>
                    {!isLived && (
                        <>
                            <TouchableOpacity
                                onPress={() => router.push(`/adventure/edit/${adventure.id}`)}
                                style={styles.headerBtn}
                            >
                                <Ionicons name="pencil-outline" size={20} color={Colors.accent} />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={handleDelete} style={styles.headerBtn}>
                                <Ionicons name="trash-outline" size={20} color={Colors.error} />
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Status badge */}
                <View style={styles.statusRow}>
                    <View style={[styles.badge, isLived ? styles.badgeLived : styles.badgePlanned]}>
                        <Ionicons
                            name={isLived ? 'heart' : 'compass-outline'}
                            size={16}
                            color={isLived ? Colors.primary : Colors.accent}
                        />
                        <Text style={[styles.badgeText, isLived ? { color: Colors.primary } : { color: Colors.accent }]}>
                            {isLived ? 'Vivida ❤️' : 'Planeada 🧭'}
                        </Text>
                    </View>
                    {isLived && (
                        <Text style={styles.lockedLabel}>
                            🔒 Bloqueada
                        </Text>
                    )}
                </View>

                {/* Title */}
                <Text style={styles.title}>{adventure.title}</Text>

                {/* Description */}
                {adventure.description ? (
                    <Text style={styles.description}>{adventure.description}</Text>
                ) : null}

                {/* Metadata cards */}
                <View style={styles.metaGrid}>
                    {formattedDate && (
                        <View style={styles.metaCard}>
                            <Ionicons name="calendar" size={20} color={Colors.accent} />
                            <Text style={styles.metaLabel}>Fecha</Text>
                            <Text style={styles.metaValue}>{formattedDate}</Text>
                        </View>
                    )}

                    {adventure.budget ? (
                        <View style={styles.metaCard}>
                            <Ionicons name="wallet" size={20} color={Colors.gold} />
                            <Text style={styles.metaLabel}>Presupuesto</Text>
                            <Text style={styles.metaValue}>${adventure.budget.toLocaleString()}</Text>
                        </View>
                    ) : null}

                    {adventure.location ? (
                        <View style={styles.metaCard}>
                            <Ionicons name="location" size={20} color={Colors.coral} />
                            <Text style={styles.metaLabel}>Ubicación</Text>
                            <Text style={styles.metaValue}>{adventure.location}</Text>
                        </View>
                    ) : null}
                </View>

                {/* Photos carousel (only lived) */}
                {isLived && adventure.photos.length > 0 && (
                    <View style={styles.photoSection}>
                        <Text style={styles.sectionTitle}>📸 Nuestros recuerdos</Text>
                        <PhotoCarousel photos={adventure.photos} />
                    </View>
                )}

                {/* Final note (only lived) */}
                {isLived && adventure.finalNote ? (
                    <View style={styles.noteSection}>
                        <Text style={styles.sectionTitle}>💌 Nota del recuerdo</Text>
                        <View style={styles.noteCard}>
                            <Text style={styles.noteText}>{adventure.finalNote}</Text>
                        </View>
                    </View>
                ) : null}
            </ScrollView>

            {/* Action button for planned adventures */}
            {!isLived && (
                <View style={styles.bottomActions}>
                    <TouchableOpacity
                        style={styles.completeBtn}
                        onPress={() => setShowCompleteModal(true)}
                    >
                        <Ionicons name="heart" size={20} color={Colors.textOnPrimary} />
                        <Text style={styles.completeBtnText}>¡Ya la vivimos! 🎉</Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Complete modal */}
            <CompleteModal
                visible={showCompleteModal}
                adventureId={adventure.id}
                adventureTitle={adventure.title}
                onClose={() => setShowCompleteModal(false)}
                onCompleted={() => {
                    setShowCompleteModal(false);
                    router.back();
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    notFound: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.background,
        gap: Spacing.md,
    },
    notFoundEmoji: {
        fontSize: 48,
    },
    notFoundText: {
        fontSize: FontSize.xl,
        fontWeight: FontWeight.bold,
        color: Colors.text,
    },
    backLink: {
        paddingVertical: Spacing.sm,
    },
    backLinkText: {
        fontSize: FontSize.md,
        color: Colors.primary,
        fontWeight: FontWeight.semibold,
    },
    // Header
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 60,
        paddingHorizontal: Spacing.xxl,
        paddingBottom: Spacing.lg,
        backgroundColor: Colors.surface,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    headerBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.borderLight,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerActions: {
        flexDirection: 'row',
        gap: Spacing.sm,
    },
    // Content
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: Spacing.xxl,
        paddingBottom: 120,
    },
    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: Spacing.lg,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full,
        gap: Spacing.xs,
    },
    badgePlanned: {
        backgroundColor: Colors.accentSoft,
    },
    badgeLived: {
        backgroundColor: Colors.primarySoft,
    },
    badgeText: {
        fontSize: FontSize.sm,
        fontWeight: FontWeight.semibold,
    },
    lockedLabel: {
        fontSize: FontSize.xs,
        color: Colors.textMuted,
        fontWeight: FontWeight.medium,
    },
    title: {
        fontSize: FontSize.xxxl,
        fontWeight: FontWeight.extrabold,
        color: Colors.text,
        marginBottom: Spacing.md,
        lineHeight: 38,
    },
    description: {
        fontSize: FontSize.md,
        color: Colors.textSecondary,
        lineHeight: 24,
        marginBottom: Spacing.xxl,
    },
    // Meta cards
    metaGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.md,
        marginBottom: Spacing.xxl,
    },
    metaCard: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: Spacing.lg,
        minWidth: (SCREEN_WIDTH - Spacing.xxl * 2 - Spacing.md) / 2 - 1,
        flex: 1,
        gap: Spacing.xs,
    },
    metaLabel: {
        fontSize: FontSize.xs,
        color: Colors.textMuted,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    metaValue: {
        fontSize: FontSize.md,
        fontWeight: FontWeight.semibold,
        color: Colors.text,
    },
    // Photo section
    photoSection: {
        marginBottom: Spacing.xxl,
    },
    sectionTitle: {
        fontSize: FontSize.xl,
        fontWeight: FontWeight.bold,
        color: Colors.text,
        marginBottom: Spacing.lg,
    },
    // Note section
    noteSection: {
        marginBottom: Spacing.xxl,
    },
    noteCard: {
        backgroundColor: Colors.primarySoft,
        borderRadius: BorderRadius.xl,
        padding: Spacing.xxl,
        borderLeftWidth: 4,
        borderLeftColor: Colors.primary,
    },
    noteText: {
        fontSize: FontSize.md,
        color: Colors.text,
        lineHeight: 24,
        fontStyle: 'italic',
    },
    // Bottom actions
    bottomActions: {
        padding: Spacing.xxl,
        paddingBottom: Spacing.huge,
        backgroundColor: Colors.surface,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
    completeBtn: {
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
    completeBtnText: {
        fontSize: FontSize.lg,
        fontWeight: FontWeight.bold,
        color: Colors.textOnPrimary,
    },
});
