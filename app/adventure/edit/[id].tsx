import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Timestamp } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { BorderRadius, Colors, FontSize, FontWeight, Spacing } from '../../../src/constants/theme';
import { updateAdventure } from '../../../src/services/adventureService';
import { useAdventureStore } from '../../../src/store/useAdventureStore';
import { showAlert } from '../../../src/utils/alertHelper';

export default function EditAdventureScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { getAdventureById } = useAdventureStore();
    const adventure = getAdventureById(id!);

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [budget, setBudget] = useState('');
    const [location, setLocation] = useState('');
    const [startDateText, setStartDateText] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (adventure) {
            setTitle(adventure.title);
            setDescription(adventure.description);
            setBudget(adventure.budget ? adventure.budget.toString() : '');
            setLocation(adventure.location || '');
            if (adventure.startDate) {
                const d = new Date(adventure.startDate.seconds * 1000);
                setStartDateText(d.toISOString().split('T')[0]);
            }
        }
    }, [adventure?.id]);

    if (!adventure || adventure.status === 'lived') {
        return (
            <View style={styles.notAllowed}>
                <View style={styles.lockCircle}>
                    <Text style={styles.lockEmoji}>🔒</Text>
                </View>
                <Text style={styles.notAllowedText}>
                    {adventure?.status === 'lived'
                        ? 'Esta aventura ya fue vivida y no se puede editar'
                        : 'Aventura no encontrada'}
                </Text>
                <TouchableOpacity onPress={() => router.back()} style={styles.backLink}>
                    <Text style={styles.backLinkText}>Volver</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const handleSave = async () => {
        if (!title.trim()) {
            showAlert('Título requerido', 'Dale un nombre a tu aventura ✨');
            return;
        }

        setIsLoading(true);
        try {
            await updateAdventure(adventure.id, {
                title: title.trim(),
                description: description.trim(),
                budget: budget ? parseFloat(budget) : null,
                location: location.trim(),
                startDate: startDateText
                    ? Timestamp.fromDate(new Date(startDateText))
                    : null,
                endDate: null,
            });

            showAlert('✅ Actualizada', 'Los cambios se han guardado', [
                { text: 'OK', onPress: () => router.back() },
            ]);
        } catch (error: any) {
            showAlert('Error', error.message || 'No se pudo actualizar');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={22} color={Colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Editar Aventura</Text>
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
                        <Text style={styles.pageEmoji}>✏️</Text>
                    </View>
                    <Text style={styles.pageSubtitle}>
                        Ajusta los detalles de tu aventura planeada
                    </Text>
                </View>

                {/* Form card */}
                <View style={styles.formCard}>
                    {/* Title */}
                    <View style={styles.fieldGroup}>
                        <View style={styles.labelRow}>
                            <Ionicons name="sparkles" size={16} color={Colors.primary} />
                            <Text style={styles.label}>Título *</Text>
                        </View>
                        <TextInput
                            style={styles.input}
                            placeholder="Título de la aventura"
                            placeholderTextColor={Colors.textMuted}
                            value={title}
                            onChangeText={setTitle}
                            maxLength={100}
                        />
                    </View>

                    {/* Description */}
                    <View style={styles.fieldGroup}>
                        <View style={styles.labelRow}>
                            <Ionicons name="document-text-outline" size={16} color={Colors.accent} />
                            <Text style={styles.label}>Descripción</Text>
                        </View>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Describe la aventura..."
                            placeholderTextColor={Colors.textMuted}
                            value={description}
                            onChangeText={setDescription}
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                        />
                    </View>

                    <View style={styles.rowFields}>
                        {/* Budget */}
                        <View style={[styles.fieldGroup, { flex: 1 }]}>
                            <View style={styles.labelRow}>
                                <Ionicons name="wallet-outline" size={16} color={Colors.gold} />
                                <Text style={styles.label}>Presupuesto</Text>
                            </View>
                            <View style={styles.budgetInputWrap}>
                                <Text style={styles.currencySymbol}>$</Text>
                                <TextInput
                                    style={[styles.input, styles.budgetInput]}
                                    placeholder="0"
                                    placeholderTextColor={Colors.textMuted}
                                    value={budget}
                                    onChangeText={setBudget}
                                    keyboardType="numeric"
                                />
                            </View>
                        </View>

                        {/* Date */}
                        <View style={[styles.fieldGroup, { flex: 1 }]}>
                            <View style={styles.labelRow}>
                                <Ionicons name="calendar-outline" size={16} color={Colors.coral} />
                                <Text style={styles.label}>Fecha</Text>
                            </View>
                            <TextInput
                                style={styles.input}
                                placeholder="YYYY-MM-DD"
                                placeholderTextColor={Colors.textMuted}
                                value={startDateText}
                                onChangeText={setStartDateText}
                            />
                        </View>
                    </View>

                    {/* Location */}
                    <View style={styles.fieldGroup}>
                        <View style={styles.labelRow}>
                            <Ionicons name="location-outline" size={16} color={Colors.coral} />
                            <Text style={styles.label}>Ubicación</Text>
                        </View>
                        <TextInput
                            style={styles.input}
                            placeholder="Ej: Cartagena, Colombia"
                            placeholderTextColor={Colors.textMuted}
                            value={location}
                            onChangeText={setLocation}
                        />
                    </View>
                </View>
            </ScrollView>

            {/* Save button */}
            <View style={styles.bottomActions}>
                <TouchableOpacity
                    style={[styles.saveBtn, isLoading && styles.saveBtnDisabled]}
                    onPress={handleSave}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <Ionicons name="checkmark" size={20} color="#fff" />
                            <Text style={styles.saveBtnText}>Guardar cambios</Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    notAllowed: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.background,
        gap: Spacing.md,
        paddingHorizontal: Spacing.xxxl,
    },
    lockCircle: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: Colors.primarySoft,
        justifyContent: 'center',
        alignItems: 'center',
    },
    lockEmoji: {
        fontSize: 32,
    },
    notAllowedText: {
        fontSize: FontSize.lg,
        fontWeight: FontWeight.semibold,
        color: Colors.text,
        textAlign: 'center',
    },
    backLink: {
        paddingVertical: Spacing.sm,
    },
    backLinkText: {
        fontSize: FontSize.md,
        color: Colors.primary,
        fontWeight: FontWeight.semibold,
    },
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
    backBtn: {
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
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: Spacing.xxl,
        paddingBottom: Spacing.huge,
    },
    heroSection: {
        alignItems: 'center',
        marginBottom: Spacing.xxl,
    },
    emojiCircle: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: Colors.accentSoft,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    pageEmoji: {
        fontSize: 32,
    },
    pageSubtitle: {
        fontSize: FontSize.md,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
    },
    formCard: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.xxl,
        padding: Spacing.xxl,
        borderWidth: 1,
        borderColor: Colors.border,
        shadowColor: 'rgba(0,0,0,0.04)',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 1,
        shadowRadius: 24,
        elevation: 3,
    },
    fieldGroup: {
        marginBottom: Spacing.xl,
    },
    labelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: Spacing.sm,
    },
    label: {
        fontSize: FontSize.sm,
        fontWeight: FontWeight.semibold,
        color: Colors.text,
    },
    input: {
        backgroundColor: Colors.background,
        borderRadius: BorderRadius.lg,
        borderWidth: 1.5,
        borderColor: Colors.border,
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        fontSize: FontSize.md,
        color: Colors.text,
        height: 50,
    },
    textArea: {
        height: 110,
        paddingTop: Spacing.md,
        lineHeight: 22,
    },
    rowFields: {
        flexDirection: 'row',
        gap: Spacing.md,
    },
    budgetInputWrap: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    currencySymbol: {
        fontSize: FontSize.xl,
        fontWeight: FontWeight.bold,
        color: Colors.gold,
        marginRight: Spacing.sm,
    },
    budgetInput: {
        flex: 1,
    },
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
        backgroundColor: Colors.accent,
        borderRadius: BorderRadius.full,
        height: 54,
        shadowColor: Colors.accent,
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
