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
                <Text style={styles.pageEmoji}>🗺️</Text>
                <Text style={styles.pageSubtitle}>
                    Planea algo increíble juntos. Solo el título es obligatorio — lo demás puedes agregarlo después.
                </Text>

                {/* Title */}
                <View style={styles.fieldGroup}>
                    <Text style={styles.label}>Título *</Text>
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
                    <Text style={styles.label}>Descripción</Text>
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

                {/* Budget */}
                <View style={styles.fieldGroup}>
                    <Text style={styles.label}>Presupuesto estimado</Text>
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

                {/* Location */}
                <View style={styles.fieldGroup}>
                    <Text style={styles.label}>📍 Ubicación</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ej: Medellín, Colombia"
                        placeholderTextColor={Colors.textMuted}
                        value={location}
                        onChangeText={setLocation}
                    />
                </View>

                {/* Date */}
                <View style={styles.fieldGroup}>
                    <Text style={styles.label}>📅 Fecha planeada</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="YYYY-MM-DD (Ej: 2026-03-15)"
                        placeholderTextColor={Colors.textMuted}
                        value={startDateText}
                        onChangeText={setStartDateText}
                    />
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
                        <ActivityIndicator color={Colors.textOnPrimary} />
                    ) : (
                        <>
                            <Ionicons name="compass" size={20} color={Colors.textOnPrimary} />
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
        paddingTop: 60,
        paddingHorizontal: Spacing.xxl,
        paddingBottom: Spacing.lg,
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
    pageEmoji: {
        fontSize: 48,
        textAlign: 'center',
        marginBottom: Spacing.md,
    },
    pageSubtitle: {
        fontSize: FontSize.md,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: Spacing.xxxl,
    },
    fieldGroup: {
        marginBottom: Spacing.xxl,
    },
    label: {
        fontSize: FontSize.md,
        fontWeight: FontWeight.semibold,
        color: Colors.text,
        marginBottom: Spacing.sm,
    },
    input: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        fontSize: FontSize.md,
        color: Colors.text,
        height: 52,
    },
    textArea: {
        height: 120,
        paddingTop: Spacing.md,
        lineHeight: 22,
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
