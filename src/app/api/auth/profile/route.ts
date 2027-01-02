import { handleAccountDeletion, handleProfileUpdate } from "@/modules/auth";

export const PATCH = handleProfileUpdate;
export const DELETE = handleAccountDeletion;
