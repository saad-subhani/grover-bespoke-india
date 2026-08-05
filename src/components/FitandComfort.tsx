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
      
      {/* Left Column: Text Content */}
      <Reveal variant="slideLeft" className="flex max-w-lg flex-col items-start">
        <SectionHeader eyebrow={preHeading} title={heading} body={body} />

        {/* Scroll Now CTA */}
        <div className="mt-10">
        <Button />
        </div>
        
      </Reveal>

      {/* Right Column: Image & Shadow */}
      <Reveal variant="slideRight" className="relative flex min-h-[400px] w-full flex-col items-center justify-center">
        {/* Main Floating Image */}
        {/* Using a placeholder. Replace src with your isolated jacket PNG */}
        <img 
          ref={imgRef}
          src={img}
          alt="Tailored suit jacket" 
          className="relative z-10 h-auto w-full max-w-md object-contain"
        />
        
        {/* Simulated Floating Ground Shadow */}
        <div className="pointer-events-none absolute bottom-[-10px] left-1/2 z-0 h-6 w-48 -translate-x-1/2 rounded-[100%] bg-black/15 blur-xl"></div>
      </Reveal>

    </Container>
  );

  if (sectionRef) {
    return <section ref={sectionRef} className="flex min-h-screen items-center"><Section spacing="compact">{content}</Section></section>;
  }

  return <Section className="flex min-h-screen items-center" spacing="compact">{content}</Section>;
}
