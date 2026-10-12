import type { ComponentType, ReactNode, RefObject } from 'react';
import { Container, Reveal, Section, SectionHeader } from './design-system';

type FitAndComfortSectionProps = {
  preHeading: string;
  heading: ReactNode;
  body: string;
  img: string;
  Button: ComponentType;
  imgRef?: RefObject<HTMLImageElement | null>;
  sectionRef?: RefObject<HTMLElement | null>;
};

export default function FitAndComfortSection({preHeading,heading,body,img,Button, imgRef, sectionRef}: FitAndComfortSectionProps) {
  const content = (
    <Container className="grid w-full grid-cols-1 items-center gap-14 lg:grid-cols-2 lg:gap-12">
      
      {/* Image Column: on mobile above text (order-1), on desktop right (lg:order-2) */}
      <Reveal variant="slideRight" className="relative flex w-full flex-col items-center justify-center order-1 lg:order-2">
        {/* Main Floating Image */}
        {/* Using a placeholder. Replace src with your isolated jacket PNG */}
        <img 
          ref={imgRef}
          src={img}
          alt="Tailored suit jacket" 
          loading="lazy"
          decoding="async"
          className="relative z-10 h-auto w-full max-w-[320px] object-contain aspect-square lg:max-w-md"
        />
        
        {/* Simulated Floating Ground Shadow */}
        <div className="pointer-events-none absolute bottom-[-10px] left-1/2 z-0 h-6 w-36 -translate-x-1/2 rounded-[100%] bg-black/15 blur-xl"></div>
      </Reveal>

      {/* Text Content: mobile below image (order-2), desktop left (lg:order-1) */}
      <Reveal variant="slideLeft" className="order-2 flex w-full flex-col items-center text-center lg:order-1 lg:max-w-lg lg:items-start lg:text-left">
        <SectionHeader eyebrow={preHeading} title={heading} body={body} className="w-full" />
      </Reveal>

      {/* Scroll Now CTA: mobile after image (order-3), desktop under text (lg:order-3) */}
      <Reveal variant="fadeUp" className="order-3 flex justify-center -mt-10 lg:order-3 lg:mt-10 lg:justify-start">
        <Button />
      </Reveal>

    </Container>
  );

  if (sectionRef) {
    return <section ref={sectionRef} className="flex min-h-screen items-center"><Section spacing="compact">{content}</Section></section>;
  }

  return <Section className="flex min-h-screen items-center" spacing="compact">{content}</Section>;
}
