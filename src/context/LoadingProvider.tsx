import { PropsWithChildren, useCallback, useEffect, useState } from "react";
import Loading from "../components/Loading";

import { LoadingContext } from "./useLoading";

export function LoadingProvider({ children }: PropsWithChildren) {
  const [isLoading, setIsLoading] = useState(true);
  const ready = useCallback(() => setIsLoading(false), []);
  useEffect(() => {
    if (!isLoading) return;
    const timeout = setTimeout(ready, 8000);
    return () => clearTimeout(timeout);
  }, [isLoading, ready]);
  return <LoadingContext.Provider value={{isLoading, ready}}>
    {isLoading && <Loading />}
    <main>{children}</main>
  </LoadingContext.Provider>;
}



