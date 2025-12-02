import { useCallback, useEffect, useRef, useState, useTransition } from "react";

/**
 * 第１引数の関数を実行し、useTransition で検知できるまで待機する Promise を返却する Hook
 *
 * @see {@link https://github.com/vercel/next.js/discussions/58520?utm_source=chatgpt.com#discussioncomment-12385197}
 *
 * @param callback 実行する関数
 * @returns        Promise を返却する関数
 */
export function useTransitionPromise<T>(callback: () => T) {
  const [isPending, startTransition] = useTransition();
  const [isTriggered, setIsTriggered] = useState(false);

  // resolve の参照
  const promiseRef = useRef<{
    value?: Promise<Awaited<T>>;
    resolver?: (() => void) | null;
  }>({});

  // callback の参照
  const callbackRef = useRef<typeof callback>(callback);
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  // トランジションが完了したら、resolve を呼び出す
  useEffect(() => {
    const promise = promiseRef.current;
    if (
      isTriggered &&
      !isPending &&
      promise &&
      promise.value &&
      promise.resolver
    ) {
      promise.resolver();
      promiseRef.current = {};
      setIsTriggered(false);
    }
    if (isPending) {
      setIsTriggered(true);
    }
  }, [isTriggered, isPending]);

  return useCallback(() => {
    const promise = promiseRef.current;
    const callback = callbackRef.current;
    if (promise.value) return promise.value;

    const newPromise = new Promise<Awaited<T>>((resolve, reject) => {
      startTransition(async () => {
        try {
          const result = await callback();
          promise.resolver = () => resolve(result);
        } catch (error) {
          promise.resolver = () => reject(error);
        }
      });
    });

    promiseRef.current = { value: newPromise };
    return newPromise;
  }, []);
}
