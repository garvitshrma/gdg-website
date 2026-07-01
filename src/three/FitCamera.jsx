import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

/**
 * Pulls the camera back on narrow / portrait screens so wide objects
 * (the building, the hero cluster) stay fully framed on mobile.
 */
export default function FitCamera({ baseZ, refAspect = 1.2 }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / size.height;
    const z = aspect < refAspect ? baseZ * (refAspect / aspect) : baseZ;
    camera.position.z = z;
    camera.updateProjectionMatrix();
  }, [size, camera, baseZ, refAspect]);
  return null;
}

export const isMobile = () =>
  typeof window !== "undefined" && window.innerWidth < 768;
