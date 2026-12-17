import Header from "@/components/Header";
import HeroCarousel from "@/components/HeroCarousel";
import CategoriesSection from "@/components/CategoriesSection";
import FormationsAndTracksSection from "@/components/FormationsAndTracksSection";
import DifferentialsSection from "@/components/DifferentialsSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import EnrollmentForm from "@/components/EnrollmentForm";
import FaqSection from "@/components/FaqSection";
import CtaBannerSection from "@/components/CtaBannerSection";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <HeroCarousel />
        <CategoriesSection />
        <FormationsAndTracksSection />
        <DifferentialsSection />
        <TestimonialsSection />
        <EnrollmentForm />
        <FaqSection />
        <CtaBannerSection />
      </main>
      <Footer />
    </>
  );
}
