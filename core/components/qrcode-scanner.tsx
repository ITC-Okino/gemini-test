"use client";

import { useToast } from "@/core/components/ui/use-toast";
import { throttle } from "es-toolkit";
import QrScanner from "qr-scanner";
import { useCallback, useEffect, useRef } from "react";

/**
 * QRコードを読み取るコンポーネントのプロパティの型。
 */
export type QRCodeScannerProps = {
  /**
   * スキャン結果を受け取る関数。
   */
  onScan: (result: QrScanner.ScanResult) => void;

  /**
   * スキャン中かどうか。
   */
  isScanning?: boolean;

  /**
   * スロットル期間。
   *
   * @default 2400
   */
  throttleIntervalMs?: number;
};

/**
 * [概要]
 * QRコードを読み取るコンポーネント
 */
export default function QRcodeScanner({
  onScan,
  isScanning = false,
  throttleIntervalMs = 2400,
}: QRCodeScannerProps) {
  const { toast } = useToast();

  // 初期化中かどうかを管理する Ref
  const isInitializingRef = useRef(false);

  // QRコードスキャナーを描画するための video 要素（video 要素は変更されないため Ref で管理）
  const videoElementRef = useRef<HTMLVideoElement>(null);

  // スキャン時に実行するコールバック関数
  const onScanRef = useRef(onScan);
  onScanRef.current = onScan;

  // スキャン中かどうかを管理する Ref
  const isScanningRef = useRef(isScanning);
  isScanningRef.current = isScanning;

  // QRコードスキャナーのインスタンス
  const scannerRef = useRef<QrScanner | null>(null);

  /** QRコードスキャナーをセットアップする関数 */
  const startScan = useCallback(async () => {
    if (!videoElementRef.current) return;
    if (isInitializingRef.current) return;
    isInitializingRef.current = true;

    try {
      // 利用可能なカメラのリストを取得
      const cameras = await QrScanner.listCameras(true);
      if (!cameras || cameras.length === 0) {
        toast({
          variant: "destructive",
          title: "カメラが検出されませんでした",
        });
        return;
      }

      // アウトカメラを優先的に探す
      const environmentCamera = cameras.find(
        (camera) =>
          camera.label.toLowerCase().includes("back") ||
          camera.label.toLowerCase().includes("背面") ||
          camera.label.toLowerCase().includes("environment"),
      );

      // アウトカメラが見つからない場合はデフォルトカメラを使用
      const selectedCameraId = environmentCamera?.id || cameras[0].id;

      // カメラの使用許可を取得
      const permission = await navigator?.mediaDevices
        ?.getUserMedia({ video: { deviceId: { exact: selectedCameraId } } })
        .catch(() => null);

      if (!permission) {
        toast({
          variant: "destructive",
          title: "カメラが有効になっているかご確認ください。",
        });
        return;
      }

      // スキャン中の場合はスキャン結果を無視する
      const onSafeScan = (result: QrScanner.ScanResult) => {
        if (!isScanningRef.current) {
          onScanRef.current(result);
        }
      };

      // スキャナを作成する
      const scanner = new QrScanner(
        videoElementRef.current,
        throttleIntervalMs
          ? throttle(onSafeScan, throttleIntervalMs, { edges: ["leading"] })
          : onSafeScan,
        {
          highlightScanRegion: true,
          highlightCodeOutline: true,
          preferredCamera: selectedCameraId,
          calculateScanRegion: (video) => {
            const videoWidth = video.videoWidth;
            const videoHeight = video.videoHeight;
            const scanRegionSize = Math.min(videoWidth, videoHeight) * 0.4;
            const x = (videoWidth - scanRegionSize) / 2;
            const y = (videoHeight - scanRegionSize) / 2;

            return {
              x: x,
              y: y,
              width: scanRegionSize,
              height: scanRegionSize,
            };
          },
        },
      );

      scannerRef.current = scanner;
      await scanner.start();
    } catch {
    } finally {
      isInitializingRef.current = false;
    }
  }, [throttleIntervalMs, toast]);

  /** QRコードスキャナーを破棄する関数 */
  const destroyScanner = useCallback(() => {
    // QRコードスキャナーを保持（参照の値が変わる可能性があるため）
    const scanner = scannerRef.current;
    if (!scanner) return;

    // QRコードスキャナーの初期化が終わってからスキャナーを破棄する
    setTimeout(() => {
      if (scanner === scannerRef.current) return;
      scannerRef.current?.destroy();
    });
  }, []);

  // アプリ起動時等にQRコードスキャナーをセットアップする
  useEffect(() => {
    startScan();
    return destroyScanner;
  }, [startScan, destroyScanner]);

  return (
    <div className="absolute top-0 left-0 h-full w-full flex-grow bg-black">
      <video ref={videoElementRef} muted className="h-full w-full" />
    </div>
  );
}
