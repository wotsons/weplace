import { auth } from "../firebaseConfig";
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    UserCredential,
    updatePassword
} from "firebase/auth";

export async function updateUserPassword(user: any, newPassword: string): Promise<void> {
    await updatePassword(user, newPassword);
}
export async function registerUser(email: string, password: string): Promise<UserCredential> {
    return await createUserWithEmailAndPassword(auth, email, password);
}

export async function loginUser(email: string, password: string): Promise<UserCredential> {
    return await signInWithEmailAndPassword(auth, email, password);
}

export async function logoutUser(): Promise<void> {
    await signOut(auth);
}