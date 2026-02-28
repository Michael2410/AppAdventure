import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
} from 'firebase/auth';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    ImageBackground,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { auth } from '../src/config/firebase';
import { BorderRadius, Colors, FontSize, FontWeight, Spacing } from '../src/constants/theme';
import { showAlert } from '../src/utils/alertHelper';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLogin, setIsLogin] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleAuth = async () => {
        if (!email.trim() || !password.trim()) {
            showAlert('Campos requeridos', 'Por favor completa email y contraseña');
            return;
        }

        setIsLoading(true);
        try {
            if (isLogin) {
                await signInWithEmailAndPassword(auth, email.trim(), password);
            } else {
                await createUserWithEmailAndPassword(auth, email.trim(), password);
            }
            router.replace('/');
        } catch (error: any) {
            let message = 'Error desconocido';
            if (error.code === 'auth/user-not-found') {
                message = 'No existe una cuenta con este email';
            } else if (error.code === 'auth/wrong-password') {
                message = 'Contraseña incorrecta';
            } else if (error.code === 'auth/email-already-in-use') {
                message = 'Ya existe una cuenta con este email';
            } else if (error.code === 'auth/weak-password') {
                message = 'La contraseña debe tener al menos 6 caracteres';
            } else if (error.code === 'auth/invalid-email') {
                message = 'El email no es válido';
            } else {
                message = error.message;
            }
            showAlert('Error', message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <ImageBackground
            source={require('../assets/images/Fondo01.jpeg')}
            style={styles.bgImage}
            resizeMode="cover"
        >
            {/* Dark overlay for readability */}
            <View style={styles.overlay} />

            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <View style={styles.content}>
                    {/* Branding */}
                    <View style={styles.header}>
                        <Text style={styles.emoji}>💕</Text>
                        <Text style={styles.title}>Nuestras{'\n'}Aventuras</Text>
                        <Text style={styles.subtitle}>
                            Tu espacio privado para guardar{'\n'}los momentos más especiales
                        </Text>
                    </View>

                    {/* Glass card form */}
                    <View style={styles.glassCard}>
                        <Text style={styles.formTitle}>
                            {isLogin ? 'Bienvenidos de vuelta' : 'Crear cuenta'}
                        </Text>

                        <View style={styles.inputContainer}>
                            <Ionicons
                                name="mail-outline"
                                size={20}
                                color="rgba(255,255,255,0.6)"
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={styles.input}
                                placeholder="Correo electrónico"
                                placeholderTextColor="rgba(255,255,255,0.4)"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                            />
                        </View>

                        <View style={styles.inputContainer}>
                            <Ionicons
                                name="lock-closed-outline"
                                size={20}
                                color="rgba(255,255,255,0.6)"
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={[styles.input, { flex: 1 }]}
                                placeholder="Contraseña"
                                placeholderTextColor="rgba(255,255,255,0.4)"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                                autoCapitalize="none"
                            />
                            <TouchableOpacity
                                onPress={() => setShowPassword(!showPassword)}
                                style={styles.eyeBtn}
                            >
                                <Ionicons
                                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                                    size={20}
                                    color="rgba(255,255,255,0.6)"
                                />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={[styles.authBtn, isLoading && styles.authBtnDisabled]}
                            onPress={handleAuth}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <>
                                    <Ionicons
                                        name={isLogin ? 'heart-outline' : 'person-add-outline'}
                                        size={20}
                                        color="#fff"
                                    />
                                    <Text style={styles.authBtnText}>
                                        {isLogin ? 'Iniciar sesión' : 'Crear cuenta'}
                                    </Text>
                                </>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.switchBtn}
                            onPress={() => setIsLogin(!isLogin)}
                        >
                            <Text style={styles.switchText}>
                                {isLogin
                                    ? '¿No tienes cuenta? '
                                    : '¿Ya tienes cuenta? '}
                                <Text style={styles.switchTextBold}>
                                    {isLogin ? 'Crear una' : 'Inicia sesión'}
                                </Text>
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    bgImage: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(20, 5, 30, 0.55)',
    },
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        justifyContent: 'flex-end',
        paddingHorizontal: Spacing.xxl,
        paddingBottom: 48,
    },
    header: {
        alignItems: 'center',
        marginBottom: Spacing.xxxl,
    },
    emoji: {
        fontSize: 48,
        marginBottom: Spacing.md,
    },
    title: {
        fontSize: 42,
        fontWeight: FontWeight.extrabold,
        color: '#fff',
        textAlign: 'center',
        lineHeight: 48,
        marginBottom: Spacing.sm,
        textShadowColor: 'rgba(0,0,0,0.4)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 8,
    },
    subtitle: {
        fontSize: FontSize.md,
        color: 'rgba(255,255,255,0.8)',
        textAlign: 'center',
        lineHeight: 22,
    },
    // Glass card
    glassCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.12)',
        borderRadius: BorderRadius.xxl,
        padding: Spacing.xxl,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.18)',
        // Blur effect is limited in RN — we simulate with semi-transparent bg
    },
    formTitle: {
        fontSize: FontSize.xl,
        fontWeight: FontWeight.bold,
        color: '#fff',
        textAlign: 'center',
        marginBottom: Spacing.xxl,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
        paddingHorizontal: Spacing.lg,
        height: 54,
        marginBottom: Spacing.md,
    },
    inputIcon: {
        marginRight: Spacing.md,
    },
    input: {
        flex: 1,
        fontSize: FontSize.md,
        color: '#fff',
    },
    eyeBtn: {
        padding: Spacing.sm,
    },
    authBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.sm,
        backgroundColor: Colors.primary,
        borderRadius: BorderRadius.xl,
        height: 54,
        marginTop: Spacing.md,
        shadowColor: Colors.primaryDark,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.5,
        shadowRadius: 12,
        elevation: 6,
    },
    authBtnDisabled: {
        opacity: 0.7,
    },
    authBtnText: {
        fontSize: FontSize.lg,
        fontWeight: FontWeight.bold,
        color: '#fff',
    },
    switchBtn: {
        alignItems: 'center',
        paddingVertical: Spacing.lg,
    },
    switchText: {
        fontSize: FontSize.md,
        color: 'rgba(255,255,255,0.7)',
    },
    switchTextBold: {
        fontWeight: FontWeight.bold,
        color: '#fff',
    },
});
