import { Platform, useWindowDimensions } from 'react-native';

export function useAppFrame() {
  const { width, height } = useWindowDimensions();
  const isWeb = Platform.OS === 'web';
  // Server rendering has no viewport. Use the design dimensions for its first frame.
  const screenWidth = width || 393;
  const screenHeight = height || 852;
  const desktopPreview = isWeb && (width === 0 || screenWidth >= 600);
  const previewScale = Math.min(1, screenHeight / 852);
  const frame = desktopPreview ? { width: 393 * previewScale, height: 852 * previewScale } : undefined;

  return {
    frame,
    width: frame?.width ?? screenWidth,
    height: frame?.height ?? screenHeight,
    scale: desktopPreview ? previewScale : 1,
  };
}
