import instance from "./api";

export const getAllUsers = async () => {
  try {
    const response = instance.get(`/users`);
    return (await response).data
  } catch (error) {
    throw error;
  }
};

export const getUser = async (id) => {
  try {
    const response = instance.get(`/users/${id}`);
    return (await response).data
  } catch (error) {
    throw error;
  }
};
export const deleteUser = async (id) => {
  try {
    const response = instance.delete(`/users/${id}`);
    return (await response).data
  } catch (error) {
    throw error;
  }
};

export const updateUserRole = async (id, role) => {
  try {
    const response = instance.put(`/users/${id}`,{role});
    return (await response).data;
  } catch (error) {
    throw error;
  }
};

export const updateUser = async(  {id , username , email })=>{
   try {
    const response = instance.put(`/users/${id}/admin`,{username , email});
    return (await response).data;
  } catch (error) {
    throw error;
  }
}
