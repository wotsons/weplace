import { addPlansAcess, setPlansAcess, updatePlansAcess } from "../dataAcess/plansAcess";

export async function addPlansAction(body: any){
    const response = await addPlansAcess(body);
    return response;
}
addPlansAction
export async function setPlansAction(body: any, id: string){
    const response = await setPlansAcess(body, id);
    return response;
}

export async function updatePlansAction(body: any, id: string){
    const response = await updatePlansAcess(body, id);
    return response;
}