import Link from "next/link";
import { Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OnlineBadge } from "@/components/site/online-badge";
import { SampleStrip } from "@/components/site/sample-strip";

export const Hero = () => {
  return (
    <section className="container grid items-center gap-16 overflow-hidden pb-20 pt-10 md:grid-cols-[1.1fr_1fr] md:pb-28 md:pt-10">
      <div>
        <p className="text-sm font-medium text-muted-foreground">Your browser is the booth</p>
        <h1 className="mt-4 text-5xl font-bold leading-[1.08] tracking-tight lg:text-7xl">
          Four quick flashes,
          <br />
          one{" "}
          <em className="font-display font-bold text-primary">perfect strip.</em>
        </h1>
        <p className="mt-6 max-w-md text-lg text-muted-foreground">
          Pull faces at your webcam, choose a film look and walk away with a photo strip you can keep.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
          <Button asChild variant="solid" className="h-12 px-7 text-base has-[>svg]:px-7">
            <Link href="/photobooth">
              <Camera />
              Step into the booth
            </Link>
          </Button>
          <Link href="/how-it-works" className="py-2 font-medium underline-offset-4 hover:underline">
            See how it works
          </Link>
        </div>
        <OnlineBadge />
      </div>

      <div className="relative mx-auto h-[640px] w-full max-w-[420px]">
        <SampleStrip
          images={["scrap-6", "scrap-1", "scrap-3"]}
          paper="#141414"
          ink="#faf6ee"
          caption="again! again!"
          className="absolute right-2 top-20 rotate-[9deg] sm:right-6"
        />
        <SampleStrip
          images={["strip-1", "strip-2", "strip-3", "strip-4"]}
          paper="#ffffff"
          ink="#1c1714"
          caption="best day"
          className="absolute left-2 top-2 -rotate-[5deg] sm:left-8"
        />
      </div>
    </section>
  );
};
