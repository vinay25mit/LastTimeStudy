export type Query = Record<string, any>;

export interface Class {
  id: number;
  name: string;
}

export interface Stream {
  id: number;
  classId: number;
  name: string;
}

export interface Subject {
  id: number;
  classId: number;
  streamId?: number;
  name: string;
}

export interface Chapter {
  id: number;
  subjectId: number;
  name: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
  password: string;
}
