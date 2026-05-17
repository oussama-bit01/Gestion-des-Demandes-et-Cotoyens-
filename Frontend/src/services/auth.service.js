import instance from "./api";

export const loginUser = async (email, password) => {
  try {
    const response = await instance.post("auth/login", {
      email: email,
      password: password,
    });
    return (await response).data;
  } catch (error) {
    throw error;
  }
};

export const registerUser = async(username, email, password) =>{
  try{
    const response = await instance.post(`/auth/register`,{
      username:username,
      email:email,
      password:password
    })
    return ( await response).data
  }catch(error){
    throw error;
  }
}

export const changePassword = async (currentPassword, newPassword) => {
  try {
    const response = await instance.put("/auth/changePassword", { currentPassword, newPassword });
    return (await response).data;
  } catch (error) {
    throw error;
  }
};
