"use client";

import { CarFront, EvCharger, LampWallUp } from "lucide-react";
import { Scene, type SharedProps } from "@/components/day/Scene";
import { TwoStatePhoto } from "@/components/day/TwoStatePhoto";
import { type Plan, useLightOnView } from "@/components/day/useLightOnView";
import { StatusCard } from "@/components/StatusCard";
import type dayTexts from "@/content/day.json";

type Props = { t: typeof dayTexts.tr.home; shared: SharedProps };

const plan: Plan = { dark: { next: "lit", after: 800 } };

// 18.30: sahne ekrana gelince evin ışıkları bir kez kendiliğinden yanar.
export function HomeScene({ t, shared }: Props) {
  const { photo, step } = useLightOnView(plan);
  const lit = step === "lit";

  return (
    <Scene
      {...shared}
      hour="18:30"
      tone="evening"
      layout="photoLeft"
      title={t.title}
      text={t.text}
      media={
        <TwoStatePhoto
          ref={photo}
          first={{ src: "/gorseller/gun-1830-once.webp", alt: t.darkAlt }}
          second={{ src: "/gorseller/gun-1830.webp", alt: t.litAlt }}
          showSecond={lit}
        />
      }
      jobs={[
        { icon: CarFront, text: t.gate },
        { icon: EvCharger, text: t.charge },
        { icon: LampWallUp, text: t.porch },
      ]}
    >
      <StatusCard
        icon={LampWallUp}
        label={t.porchLabel}
        value={lit ? t.porchOn : t.porchOff}
        level={lit ? 80 : 0}
      />
      <StatusCard icon={EvCharger} label={t.chargeLabel} value={t.chargeValue} level={46} />
    </Scene>
  );
}
