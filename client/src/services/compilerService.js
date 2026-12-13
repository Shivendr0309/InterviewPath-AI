import api from "../api/axios";

export const executeCompilerCode = async payload => {
  const response = await api.post("/compiler/execute", payload);
  return response.data.data;
};

export const getCompilerHistory = async () => {
  const response = await api.get("/compiler/history");
  return response.data.data;
};
