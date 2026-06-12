import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';

interface EffectsProps {
  bloomIntensity?: number;
  bloomLuminanceThreshold?: number;
  bloomLuminanceSmoothing?: number;
  bloomMipmapBlur?: boolean;
  vignetteOffset?: number;
  vignetteDarkness?: number;
  enabled?: boolean;
}

export default function Effects({
  bloomIntensity = 1.2,
  bloomLuminanceThreshold = 0.2,
  bloomLuminanceSmoothing = 0.9,
  bloomMipmapBlur = true,
  vignetteOffset = 0.3,
  vignetteDarkness = 0.5,
  enabled = true,
}: EffectsProps) {
  if (!enabled) return null;

  return (
    <EffectComposer multisampling={8}>
      <Bloom
        intensity={bloomIntensity}
        luminanceThreshold={bloomLuminanceThreshold}
        luminanceSmoothing={bloomLuminanceSmoothing}
        mipmapBlur={bloomMipmapBlur}
      />
      <Vignette offset={vignetteOffset} darkness={vignetteDarkness} />
    </EffectComposer>
  );
}
