import { firestore } from "../firebaseConfig";
import { addDoc, collection, doc, setDoc, updateDoc } from "firebase/firestore";

const plansReference = collection(firestore,'planos');
export async function addPlansAcess(body: any) {
    const response = await addDoc(plansReference, body);
    return response;
  }

export async function setPlansAcess(body: any, id: string) {
  const response = await setDoc(doc(plansReference, id), body);
  return response;
}

export async function updatePlansAcess(body: any, id: string) {
  const response = await updateDoc(doc(plansReference, id), body);
  return response;
}