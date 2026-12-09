import api from "./api";

interface PlaceData {
    name: string;
    address: string;
    description?: string;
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

export async function getPlaceById(id: string) {
    try {
        const response = await api.get(`/places/${id}`);
        return response.data;
    } catch (error) {
        console.error("Erro ao buscar local por ID:", error);
        throw error;
    }
}

export async function updatePlace(id: string, placeData: Partial<PlaceData>) {
    try {
        const response = await api.put(`/places/${id}`, placeData);
        return response.data;
    } catch (error) {
        console.error("Erro ao atualizar local:", error);
        throw error;
    }
}

export async function deletePlace(id: string) {
    try {
        await api.delete(`/places/${id}`);
    } catch (error) {
        console.error("Erro ao deletar local:", error);
        throw error;
    }
}
