export interface Stream {
id: string; // e.g., science, commerce, arts
name: string;
}


export interface Class {
id: string; // e.g., class_10, class_11
name: string;
streams: Stream[];
}


export interface Subject {
id: string;
name: string;
classId: string;
streamId?: string; // optional if subjects depend on stream
}


export interface Chapter {
id: string;
name: string;
subjectId: string;
bullets: string[]; // bullet point explanations
}