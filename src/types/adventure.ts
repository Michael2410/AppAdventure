import { Timestamp } from 'firebase/firestore';

export type AdventureStatus = 'planned' | 'lived';

export interface Adventure {
    id: string;
    title: string;
    description: string;
    budget: number | null;
    startDate: Timestamp | null;
    endDate: Timestamp | null;
    status: AdventureStatus;
    photos: string[];
    finalNote: string;
    location: string;
    createdAt: Timestamp;
    createdBy: string;
}

export type AdventureFormData = Omit<Adventure, 'id' | 'createdAt' | 'createdBy' | 'photos' | 'finalNote' | 'status'>;

export interface CompleteAdventureData {
    photos: string[];
    finalNote: string;
}
