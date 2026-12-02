export interface AdminActionState {
  readonly status: "idle" | "success" | "error";
  readonly message: string;
}

export const INITIAL_ADMIN_ACTION_STATE: AdminActionState = {
  status: "idle",
  message: "",
};
