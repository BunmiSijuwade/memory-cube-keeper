import React, { createContext, useContext, useState, useCallback } from "react";

export type ClusterMode = "gps" | "date" | "manual";

export interface CubeFace {
  id: string;
  name: string;
  emoji: string;
  accentColour: string;
  position: number;
  photoUrls: string[];
}

interface CubeContextValue {
  faces: CubeFace[];
  setFaces: React.Dispatch<React.SetStateAction<CubeFace[]>>;
  clusterMode: ClusterMode;
  setClusterMode: React.Dispatch<React.SetStateAction<ClusterMode>>;
  photoFiles: File[];
  setPhotoFiles: React.Dispatch<React.SetStateAction<File[]>>;
  thumbnailUrls: string[];
  addPhotos: (files: File[]) => void;
  removePhoto: (index: number) => void;
  clearPhotos: () => void;
}

const CubeContext = createContext<CubeContextValue | null>(null);

export const useCube = () => {
  const ctx = useContext(CubeContext);
  if (!ctx) throw new Error("useCube must be used within CubeProvider");
  return ctx;
};

export const CubeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [faces, setFaces] = useState<CubeFace[]>([]);
  const [clusterMode, setClusterMode] = useState<ClusterMode>("gps");
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [thumbnailUrls, setThumbnailUrls] = useState<string[]>([]);

  const addPhotos = useCallback((files: File[]) => {
    setPhotoFiles((prev) => [...prev, ...files]);
    const urls = files.map((f) => URL.createObjectURL(f));
    setThumbnailUrls((prev) => [...prev, ...urls]);
  }, []);

  const removePhoto = useCallback((index: number) => {
    setPhotoFiles((prev) => prev.filter((_, i) => i !== index));
    setThumbnailUrls((prev) => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  }, []);

  const clearPhotos = useCallback(() => {
    thumbnailUrls.forEach((url) => URL.revokeObjectURL(url));
    setPhotoFiles([]);
    setThumbnailUrls([]);
  }, [thumbnailUrls]);

  return (
    <CubeContext.Provider
      value={{
        faces,
        setFaces,
        clusterMode,
        setClusterMode,
        photoFiles,
        setPhotoFiles,
        thumbnailUrls,
        addPhotos,
        removePhoto,
        clearPhotos,
      }}
    >
      {children}
    </CubeContext.Provider>
  );
};
