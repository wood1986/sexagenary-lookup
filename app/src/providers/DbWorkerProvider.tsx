import { createContext, useCallback, useState, type ReactNode } from "react";
import { DbMessageType } from "../DbType";

// eslint-disable-next-line react-refresh/only-export-components
export const DbWorkerContext = createContext<{
  postMessage: <TResult>(
    type: keyof typeof DbMessageType,
    payload: unknown,
  ) => Promise<TResult>;
  isDbReadyPromise: Promise<boolean>;
} | null>(null);

export function DbWorkerProvider({
  url,
  children,
}: {
  url: string;
  children?: ReactNode;
}) {
  const [worker] = useState(
    () =>
      new Worker(new URL("../dbWorker.ts", import.meta.url), {
        type: "module",
      }),
  );
  const postMessage: <TResult>(
    type: keyof typeof DbMessageType,
    payload: unknown,
  ) => Promise<TResult> = useCallback(
    async function <TResult>(
      type: keyof typeof DbMessageType,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      payload: any,
    ): Promise<TResult> {
      return new Promise((resolve, reject) => {
        const onMessage = (event: MessageEvent) => {
          if (event.data.type === type) {
            worker.removeEventListener("message", onMessage);
            worker.removeEventListener("error", onError);
            resolve(event.data.result as TResult);
          }
        };
        const onError = (error: ErrorEvent) => {
          worker.removeEventListener("message", onMessage);
          worker.removeEventListener("error", onError);
          reject(error);
        };
        worker.addEventListener("message", onMessage);
        worker.addEventListener("error", onError);

        worker.postMessage({ type, payload });
      });
    },
    [worker],
  );
  const [isDbReadyPromise] = useState<Promise<boolean>>(() =>
    postMessage<boolean>(DbMessageType.initializeDb, { url }),
  );

  return (
    <DbWorkerContext.Provider value={{ postMessage, isDbReadyPromise }}>
      {children}
    </DbWorkerContext.Provider>
  );
}
