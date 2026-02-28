import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

export const pickImages = async (): Promise<string[]> => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
        throw new Error('Se necesitan permisos para acceder a la galería');
    }

    const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        quality: 0.8,
        selectionLimit: 10,
    });

    if (result.canceled) return [];

    // Compress each selected image
    const compressedUris: string[] = [];
    for (const asset of result.assets) {
        const compressed = await compressImage(asset.uri);
        compressedUris.push(compressed);
    }

    return compressedUris;
};

export const compressImage = async (uri: string): Promise<string> => {
    const manipulated = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 1200 } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
    );
    return manipulated.uri;
};

export const takePhoto = async (): Promise<string | null> => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
        throw new Error('Se necesitan permisos para acceder a la cámara');
    }

    const result = await ImagePicker.launchCameraAsync({
        quality: 0.8,
    });

    if (result.canceled) return null;

    const compressed = await compressImage(result.assets[0].uri);
    return compressed;
};
