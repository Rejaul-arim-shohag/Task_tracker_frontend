export type SignupStatus = "idle" | "loading" | "success" | "error";

export type SignupRequest = {
  name: string;
  email: string;
  password: string;
};
