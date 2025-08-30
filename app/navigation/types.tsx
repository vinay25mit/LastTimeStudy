export type RootStackParamList = {
  Login: undefined;
  Dashboard: undefined;
  ClassStream: undefined;
  Subjects: { classId: number; streamId?: number }; 
  ChapterList: { subjectId: number; subjectName: string };
  ChapterDetail: { chapterId: number; chapterName: string };
  ChatBot: { context?: string };
};
