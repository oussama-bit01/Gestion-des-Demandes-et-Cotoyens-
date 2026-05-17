import instance from "./api";

export const getDemandeByIdCitizen = async (idCitizen) => {
  try {
    const response = await instance.get(`/citizens/${idCitizen}/demandes`);
    return (await response).data;
  } catch (error) {
    throw error;
  }
};
export const createRequest = async ({ titre, description, citizenId }) => {
  try {
    const response = await instance.post(`/demandes`, {
      titre: titre,
      description: description,
      citizenId: citizenId,
    });
    return (await response).data;
  } catch (error) {
    throw error;
  }
};
export const getRequestById = async (id) => {
  try {
    const response = instance.get(`/demandes/${id}`);
    return (await response).data;
  } catch (error) {
    throw error;
  }
};
export const getAllDemandes = async () =>{
  try{
    const response = instance.get(`/demandes`);
    return (await response).data;
  }catch(error){
    throw error;
  }
}
export const updateDemandeStatus  = async (id ,statustype ) =>{
  try{
    const response =instance.put(`/demandes/${id}` ,{ statustype })
    return (await response).data;
  }catch(error){
    throw error;
  }
}
export const deleteDemande = async (id) =>{
   try{
    const response =instance.delete(`/demandes/${id}`)
    return (await response).data;
  }catch(error){
    throw error;
  }
}