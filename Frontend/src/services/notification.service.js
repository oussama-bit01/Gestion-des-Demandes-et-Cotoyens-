import instance from "./api";

export const getNotifications = async (userId) => {
  const response = await instance.get(`/notifications/${userId}`);
  return response.data;
};

export const markAsRead = async (id) => {
  const response = await instance.put(`/notifications/${id}/read`);
  return response.data;
};