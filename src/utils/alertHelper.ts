import { Alert, Platform } from 'react-native';

// Alert.alert doesn't work properly on web — use window.confirm as fallback
export const showAlert = (
    title: string,
    message: string,
    buttons?: Array<{ text: string; style?: string; onPress?: () => void }>
) => {
    if (Platform.OS === 'web') {
        if (buttons && buttons.length > 1) {
            // Confirmation dialog (Cancel + Action)
            const confirmed = window.confirm(`${title}\n\n${message}`);
            if (confirmed) {
                const actionBtn = buttons.find(
                    (b) => b.style !== 'cancel' && b.onPress
                );
                actionBtn?.onPress?.();
            }
        } else {
            // Simple alert with optional callback
            window.alert(`${title}\n\n${message}`);
            if (buttons && buttons[0]?.onPress) {
                buttons[0].onPress();
            }
        }
    } else {
        Alert.alert(title, message, buttons as any);
    }
};
