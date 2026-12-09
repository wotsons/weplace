import { firestore } from "../firebaseConfig";
import { collection, addDoc, doc, setDoc, updateDoc, getDoc, DocumentReference } from "firebase/firestore";

interface UserData {
    id?: string;
    email: string;
    name?: string;
    [key: string]: any;
}

const usersCollection = collection(firestore, "usuarios");

export async function addUser(body: UserData): Promise<DocumentReference> {
    return await addDoc(usersCollection, body);
}

export async function setUser(body: UserData, id: string): Promise<void> {
    await setDoc(doc(usersCollection, id), body);
}

export async function updateUser(body: Partial<UserData>, id: string): Promise<void> {
    await updateDoc(doc(usersCollection, id), body);
}

export async function getUser(id: string): Promise<UserData | null> {
    const docSnap = await getDoc(doc(usersCollection, id));
    return docSnap.exists() ? (docSnap.data() as UserData) : null;
}
