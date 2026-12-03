export type TUserRole = 'attendee' | 'organizer';

export interface ISignupPayload {
  name: string;
  email: string;
  password: string;
  role?: TUserRole;
}

export interface ILoginPayload {
  email: string;
  password: string;
}

export interface IJwtPayload {
  id: number;
  role: TUserRole;
}
