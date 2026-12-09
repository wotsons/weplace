import api from "./api";

export type GenderPreference = "any" | "male" | "female";

// Espelha a tabela `places` do backend (backend/init.sql).
export interface PlaceData {
    id_user: string;
    address: string;
    city: string;
    state: string;
    guests: number;
    rooms: number;
    bathrooms: number;
    garage: boolean;
    value: number;
    description?: string;
    gender_preference: GenderPreference;
    image_url?: string | null;
}

export async function createPlace(placeData: PlaceData) {
    try {
        const response = await api.post("/places", placeData);
        return response.data;
    } catch (error) {
        console.error("Erro ao criar um local:", error);
        throw error;
    }
}

export async function getPlaces() {
    try {
        const response = await api.get("/places");
        return response.data;
    } catch (error) {
        console.error("Erro ao buscar locais:", error);
        throw error;
    }
}

export async function updatePlace(id: string | number, placeData: Partial<Omit<PlaceData, "id_user">>) {
    try {
        const response = await api.put(`/places/${id}`, placeData);
        return response.data;
    } catch (error) {
        console.error("Erro ao atualizar local:", error);
        throw error;
    }
}

export async function deletePlace(id: string | number) {
    try {
        await api.delete(`/places/${id}`);
    } catch (error) {
        console.error("Erro ao deletar local:", error);
        throw error;
    }
}
