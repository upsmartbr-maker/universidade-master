import Header from "@/components/Header";
import HeroCarousel from "@/components/HeroCarousel";
import CategoriesSection from "@/components/CategoriesSection";
import DifferentialsSection from "@/components/DifferentialsSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import EnrollmentForm from "@/components/EnrollmentForm";
import FaqSection from "@/components/FaqSection";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <HeroCarousel />
        <CategoriesSection />
        <DifferentialsSection />
        <HowItWorksSection />
        <TestimonialsSection />
        <EnrollmentForm />
        <FaqSection />
      </main>
      <Footer />
    </>
  );
}
