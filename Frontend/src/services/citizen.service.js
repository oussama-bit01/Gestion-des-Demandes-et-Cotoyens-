import instance from "./api";

export const createCitizen = async (nom, prenom, email) => {
  const response = await instance.post("auth/completeProfile", {
    email: email,
    nom: nom,
    prenom: prenom,
  });
  return (await response).data;
};

export const upadateCitizen = async (nom, prenom, email, phone, address, cin, photo, birthDate, birthPlace, metier ,id) => {
  try {
    const response = await instance.put(`/citizens/${id}`, {
      email: email,
      nom: nom,
      prenom: prenom,
      phone : phone,
      address : address,
      cin:cin,
      photo:photo,
      birthDate :birthDate,
      birthPlace:birthPlace,
      metier:metier

    });
    return (await response).data;
  } catch (error) {
    throw error;
  }
};

export const getCitizenById = async (id) => {
  try {
    const response = await instance.get(`/citizens/${id}`);
    return (await response).data
  } catch (error) {
    throw error;
  }
};

export const uploadPhoto = async(file ,id ) =>{
  const formData = new FormData();
  formData.append('avatar', file);
  try{
    const response =await instance.post(`/citizens/${id}/upload` ,formData)
    return(await response).data
  }catch(error){
    throw error;
  }
}
