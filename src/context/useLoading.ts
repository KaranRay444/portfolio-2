import { createContext, useContext } from "react";

export const LoadingContext = createContext({isLoading: true, ready: () => {}});
export const useLoading = () => useContext(LoadingContext);
