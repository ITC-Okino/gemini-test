import React from "react";

/**
 * カウントダウンタイマー
 */
const useTimer = (props: {
  time: number; // タイマーの秒数
}) => {
  const [countTime, setCountTime] = React.useState<number>(props.time);

  React.useEffect(() => {
    // 毎秒1ずつ減らしていく
    const interval = setInterval(() => {
      setCountTime((prev) => {
        const newTime = prev - 1;
        if (newTime < 0) {
          return 0;
        }
        return newTime;
      });
    }, 1000);
    return () => {
      clearInterval(interval);
    };
  }, []);

  // 初期化処理
  const reset = React.useCallback(() => {
    setCountTime(props.time);
  }, [props.time]);

  return { countTime, reset };
};

export { useTimer };
