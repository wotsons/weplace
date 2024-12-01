import { firestore } from "../firebaseConfig";
import { addDoc, collection, doc, setDoc, updateDoc } from "firebase/firestore";

const plansReferente = collection(firestore,'planos');

export async function addPlansAcess(body: any) {
    const response = await addDoc(plansReferente, body);
    return response;
  }

  export async function setPlansAcess(body: any, id: string) {
    const response = await setDoc(doc(plansReferente, id), body);
    return response;
  }

  export async function updatePlansAcess(body: any, id: string) {
    const response = await updateDoc(doc(plansReferente, id), body);
    return response;
  }