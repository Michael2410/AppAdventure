import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Timestamp } from 'firebase/firestore';
import React, { useState } from 'react';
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
import { BorderRadius, Colors, FontSize, FontWeight, Spacing } from '../../src/constants/theme';
import { createAdventure } from '../../src/services/adventureService';
import { useAuthStore } from '../../src/store/useAuthStore';
import { showAlert } from '../../src/utils/alertHelper';

export default function NewAdventureScreen() {
    const { user } = useAuthStore();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [budget, setBudget] = useState('');
    const [location, setLocation] = useState('');
    const [startDateText, setStartDateText] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSave = async () => {
        if (!title.trim()) {
            showAlert('Título requerido', 'Dale un nombre a tu aventura ✨');
            return;
        }

        if (!user) return;

        setIsLoading(true);
        try {
            await createAdventure(
                {
                    title: title.trim(),
                    description: description.trim(),
                    budget: budget ? parseFloat(budget) : null,
                    location: location.trim(),
                    startDate: startDateText ? Timestamp.fromDate(new Date(startDateText)) : null,
                    endDate: null,
                },
                user.uid
            );

            showAlert('🎉 ¡Aventura creada!', 'Tu nueva aventura ha sido registrada', [
                { text: 'Perfecto', onPress: () => router.back() },
            ]);
        } catch (error: any) {
            showAlert('Error', error.message || 'No se pudo crear la aventura');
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
                    <Ionicons name="close" size={24} color={Colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Nueva Aventura</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Hero emoji */}
                <View style={styles.heroSection}>
                    <View style={styles.emojiCircle}>
                        <Text style={styles.pageEmoji}>🗺️</Text>
                    </View>
                    <Text style={styles.pageSubtitle}>
                        Planea algo increíble juntos.{'\n'}Solo el título es obligatorio.
                    </Text>
                </View>

                {/* Form card */}
                <View style={styles.formCard}>
                    {/* Title */}
                    <View style={styles.fieldGroup}>
                        <View style={styles.labelRow}>
                            <Ionicons name="sparkles" size={16} color={Colors.primary} />
                            <Text style={styles.label}>Título de la aventura *</Text>
                        </View>
                        <TextInput
                            style={styles.input}
                            placeholder="Ej: Viaje a la montaña 🏔️"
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
                            placeholder="¿Qué planean hacer? Describe la aventura..."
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
                            placeholder="Ej: Medellín, Colombia"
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
                            <Ionicons name="compass" size={20} color="#fff" />
                            <Text style={styles.saveBtnText}>Crear aventura</Text>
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
    // Hero section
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
    pageSubtitle: {
        fontSize: FontSize.md,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
    },
    // Form card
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
