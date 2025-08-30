export type Role = 'admin' | 'user';


export interface User {
id: string;
name: string;
email: string;
role: Role;
classId?: string; // selected by user
streamId?: string; // selected by user
}