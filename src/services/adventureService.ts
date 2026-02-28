import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    query,
    Timestamp,
    updateDoc,
    where
} from 'firebase/firestore';
import { Platform } from 'react-native';
import { CLOUDINARY_UPLOAD_PRESET, CLOUDINARY_UPLOAD_URL } from '../config/cloudinary';
import { db } from '../config/firebase';
import { Adventure, AdventureFormData, CompleteAdventureData } from '../types/adventure';

const COLLECTION_NAME = 'adventures';

// Create a new adventure
export const createAdventure = async (
    data: AdventureFormData,
    userId: string
): Promise<string> => {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
        ...data,
        status: 'planned',
        photos: [],
        finalNote: '',
        createdAt: Timestamp.now(),
        createdBy: userId,
    });
    return docRef.id;
};

// Update a planned adventure
export const updateAdventure = async (
    id: string,
    data: Partial<AdventureFormData>
): Promise<void> => {
    const docRef = doc(db, COLLECTION_NAME, id);
    await updateDoc(docRef, data);
};

// Delete a planned adventure
export const deleteAdventure = async (id: string): Promise<void> => {
    const docRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(docRef);
};

// Mark adventure as lived with photos and note
export const completeAdventure = async (
    id: string,
    data: CompleteAdventureData
): Promise<void> => {
    const docRef = doc(db, COLLECTION_NAME, id);
    await updateDoc(docRef, {
        status: 'lived',
        photos: data.photos,
        finalNote: data.finalNote,
    });
};

// Upload a photo to Cloudinary (free tier)
export const uploadPhoto = async (
    adventureId: string,
    uri: string,
    index: number
): Promise<string> => {
    const formData = new FormData();
    const filename = `photo_${index}_${Date.now()}.jpg`;

    // On web, we need to convert the URI to an actual Blob
    // On native, we use the RN-specific { uri, type, name } object
    if (Platform.OS === 'web') {
        const response = await fetch(uri);
        const blob = await response.blob();
        formData.append('file', blob, filename);
    } else {
        formData.append('file', {
            uri,
            type: 'image/jpeg',
            name: filename,
        } as any);
    }

    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    formData.append('folder', `adventures/${adventureId}`);

    const res = await fetch(CLOUDINARY_UPLOAD_URL, {
        method: 'POST',
        body: formData,
    });

    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        console.error('Cloudinary error:', errorData);
        throw new Error(errorData?.error?.message || 'Error al subir la foto');
    }

    const data = await res.json();
    return data.secure_url;
};

// Subscribe to real-time updates
export const subscribeToAdventures = (
    userId: string,
    callback: (adventures: Adventure[]) => void
) => {
    const q = query(
        collection(db, COLLECTION_NAME),
        where('createdBy', '==', userId)
    );

    return onSnapshot(
        q,
        (snapshot) => {
            const adventures: Adventure[] = snapshot.docs.map((docSnap) => ({
                id: docSnap.id,
                ...docSnap.data(),
            })) as Adventure[];
            // Sort client-side to avoid needing a composite Firestore index
            adventures.sort((a, b) => {
                const aTime = a.createdAt?.seconds || 0;
                const bTime = b.createdAt?.seconds || 0;
                return bTime - aTime;
            });
            callback(adventures);
        },
        (error) => {
            console.error('Firestore subscription error:', error);
            // Still call callback with empty array so UI doesn't hang
            callback([]);
        }
    );
};

