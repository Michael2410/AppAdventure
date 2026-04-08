import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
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
                <View style={styles.notFoundCircle}>
                    <Text style={{ fontSize: 32 }}>🔍</Text>
                </View>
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
            {/* Minimal header — just back button */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={22} color={Colors.text} />
                </TouchableOpacity>
                {isLived && (
                    <View style={styles.lockedChip}>
                        <Ionicons name="lock-closed" size={12} color={Colors.textMuted} />
                        <Text style={styles.lockedText}>Bloqueada</Text>
                    </View>
                )}
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Status badge */}
                <View style={[styles.badge, isLived ? styles.badgeLived : styles.badgePlanned]}>
                    <Ionicons
                        name={isLived ? 'heart' : 'compass-outline'}
                        size={13}
                        color={isLived ? Colors.primary : Colors.accent}
                    />
                    <Text style={[styles.badgeText, { color: isLived ? Colors.primary : Colors.accent }]}>
                        {isLived ? 'Vivida' : 'Planeada'}
                    </Text>
                </View>

                {/* Title — big and prominent */}
                <Text style={styles.title}>{adventure.title}</Text>

                {/* Description */}
                {adventure.description ? (
                    <Text style={styles.description}>{adventure.description}</Text>
                ) : null}

                {/* Divider */}
                {(formattedDate || adventure.budget || adventure.location) && (
                    <View style={styles.divider} />
                )}

                {/* Info rows — clean list style */}
                {formattedDate && (
                    <View style={styles.infoRow}>
                        <View style={[styles.infoIcon, { backgroundColor: Colors.accentSoft }]}>
                            <Ionicons name="calendar" size={16} color={Colors.accent} />
                        </View>
                        <View style={styles.infoContent}>
                            <Text style={styles.infoLabel}>Fecha</Text>
                            <Text style={styles.infoValue}>{formattedDate}</Text>
                        </View>
                    </View>
                )}

                {adventure.location ? (
                    <View style={styles.infoRow}>
                        <View style={[styles.infoIcon, { backgroundColor: '#FFF0F0' }]}>
                            <Ionicons name="location" size={16} color={Colors.coral} />
                        </View>
                        <View style={styles.infoContent}>
                            <Text style={styles.infoLabel}>Ubicación</Text>
                            <Text style={styles.infoValue}>{adventure.location}</Text>
                        </View>
                    </View>
                ) : null}

                {adventure.budget ? (
                    <View style={styles.infoRow}>
                        <View style={[styles.infoIcon, { backgroundColor: Colors.goldLight }]}>
                            <Ionicons name="wallet" size={16} color={Colors.gold} />
                        </View>
                        <View style={styles.infoContent}>
                            <Text style={styles.infoLabel}>Presupuesto</Text>
                            <Text style={styles.infoValue}>${adventure.budget.toLocaleString()}</Text>
                        </View>
                    </View>
                ) : null}

                {/* Photos section (lived) */}
                {isLived && adventure.photos.length > 0 && (
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <Ionicons name="images" size={18} color={Colors.primary} />
                            <Text style={styles.sectionTitle}>Nuestros recuerdos</Text>
                        </View>
                        <PhotoCarousel photos={adventure.photos} />
                    </View>
                )}

                {/* Final note (lived) */}
                {isLived && adventure.finalNote ? (
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <Ionicons name="chatbubble-ellipses" size={18} color={Colors.primary} />
                            <Text style={styles.sectionTitle}>Nota del recuerdo</Text>
                        </View>
                        <View style={styles.noteCard}>
                            <Text style={styles.noteQuote}>"</Text>
                            <Text style={styles.noteText}>{adventure.finalNote}</Text>
                        </View>
                    </View>
                ) : null}

                {/* Edit / Delete actions — inline, below content */}
                {!isLived && (
                    <View style={styles.actionsSection}>
                        <View style={styles.divider} />
                        <View style={styles.actionRow}>
                            <TouchableOpacity
                                style={styles.actionBtn}
                                onPress={() => router.push(`/adventure/edit/${adventure.id}`)}
                            >
                                <Ionicons name="pencil-outline" size={18} color={Colors.accent} />
                                <Text style={[styles.actionBtnText, { color: Colors.accent }]}>Editar</Text>
                            </TouchableOpacity>

                            <View style={styles.actionDivider} />

                            <TouchableOpacity style={styles.actionBtn} onPress={handleDelete}>
                                <Ionicons name="trash-outline" size={18} color={Colors.error} />
                                <Text style={[styles.actionBtnText, { color: Colors.error }]}>Eliminar</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                )}
            </ScrollView>

            {/* Bottom CTA for planned */}
            {!isLived && (
                <View style={styles.bottomActions}>
                    <TouchableOpacity
                        style={styles.completeBtn}
                        onPress={() => setShowCompleteModal(true)}
                    >
                        <Ionicons name="heart" size={20} color="#fff" />
                        <Text style={styles.completeBtnText}>¡Ya la vivimos!</Text>
                    </TouchableOpacity>
                </View>
            )}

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
    notFoundCircle: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: Colors.primarySoft,
        justifyContent: 'center',
        alignItems: 'center',
    },
    notFoundText: {
        fontSize: FontSize.xl,
        fontWeight: FontWeight.bold,
        color: Colors.text,
    },
    backLink: { paddingVertical: Spacing.sm },
    backLinkText: {
        fontSize: FontSize.md,
        color: Colors.primary,
        fontWeight: FontWeight.semibold,
    },

    // ─── Header ───
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 50,
        paddingHorizontal: Spacing.xxl,
        paddingBottom: Spacing.md,
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
    },
    lockedChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: Colors.surface,
        paddingHorizontal: Spacing.md,
        paddingVertical: 6,
        borderRadius: BorderRadius.full,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    lockedText: {
        fontSize: FontSize.xs,
        color: Colors.textMuted,
        fontWeight: FontWeight.medium,
    },

    // ─── Scroll content ───
    scrollView: { flex: 1 },
    scrollContent: {
        paddingHorizontal: Spacing.xxl,
        paddingTop: Spacing.md,
        paddingBottom: 130,
    },

    // ─── Badge ───
    badge: {
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: 5,
        borderRadius: BorderRadius.full,
        gap: 5,
        marginBottom: Spacing.lg,
    },
    badgePlanned: { backgroundColor: Colors.accentSoft },
    badgeLived: { backgroundColor: Colors.primarySoft },
    badgeText: {
        fontSize: 10,
        fontWeight: FontWeight.bold,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },

    // ─── Title & description ───
    title: {
        fontSize: 30,
        fontWeight: FontWeight.extrabold,
        color: Colors.text,
        lineHeight: 36,
        marginBottom: Spacing.md,
    },
    description: {
        fontSize: FontSize.md,
        color: Colors.textSecondary,
        lineHeight: 24,
        marginBottom: Spacing.sm,
    },

    // ─── Divider ───
    divider: {
        height: 1,
        backgroundColor: Colors.border,
        marginVertical: Spacing.xl,
    },

    // ─── Info rows ───
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        marginBottom: Spacing.lg,
    },
    infoIcon: {
        width: 38,
        height: 38,
        borderRadius: 11,
        justifyContent: 'center',
        alignItems: 'center',
    },
    infoContent: { flex: 1 },
    infoLabel: {
        fontSize: FontSize.xs,
        color: Colors.textMuted,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 1,
    },
    infoValue: {
        fontSize: FontSize.md,
        fontWeight: FontWeight.semibold,
        color: Colors.text,
    },

    // ─── Sections ───
    section: {
        marginTop: Spacing.xl,
        marginBottom: Spacing.md,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        marginBottom: Spacing.lg,
    },
    sectionTitle: {
        fontSize: FontSize.lg,
        fontWeight: FontWeight.bold,
        color: Colors.text,
    },

    // ─── Note ───
    noteCard: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.xl,
        padding: Spacing.xxl,
        borderWidth: 1,
        borderColor: Colors.border,
        borderLeftWidth: 4,
        borderLeftColor: Colors.primary,
    },
    noteQuote: {
        fontSize: 40,
        color: Colors.primaryLight,
        fontWeight: FontWeight.extrabold,
        lineHeight: 34,
        marginBottom: 4,
    },
    noteText: {
        fontSize: FontSize.md,
        color: Colors.textSecondary,
        lineHeight: 24,
        fontStyle: 'italic',
    },

    // ─── Action buttons (edit / delete) ───
    actionsSection: {
        marginTop: Spacing.sm,
    },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 0,
    },
    actionBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.sm,
        paddingVertical: Spacing.lg,
    },
    actionBtnText: {
        fontSize: FontSize.md,
        fontWeight: FontWeight.semibold,
    },
    actionDivider: {
        width: 1,
        height: 24,
        backgroundColor: Colors.border,
    },

    // ─── Bottom CTA ───
    bottomActions: {
        padding: Spacing.xxl,
        paddingBottom: 36,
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
        borderRadius: BorderRadius.full,
        height: 54,
        shadowColor: Colors.primaryDark,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 6,
    },
    completeBtnText: {
        fontSize: FontSize.lg,
        fontWeight: FontWeight.bold,
        color: '#fff',
    },
});
