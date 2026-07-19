export type SignupStatus = "idle" | "loading" | "success" | "error";
export type LoginStatus = "idle" | "loading" | "success" | "error";

export type SignupRequest = {
  name: string;
  email: string;
  password: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  token: string;
  raw: unknown;
};

export type UserProfile = {
  id: number;
  name: string;
  email: string;
};
