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
import { getPublicCategoriesWithCounts } from "@/lib/courses-repo";

export default async function HomePage() {
  const categories = await getPublicCategoriesWithCounts();
  const totalCourses = categories.reduce((sum, c) => sum + c.courseCount, 0);

  return (
    <>
      <Header categories={categories} />
      <main>
        <HeroCarousel />
        <CategoriesSection categories={categories} />
        <FormationsAndTracksSection categories={categories} />
        <DifferentialsSection totalCourses={totalCourses} />
        <TestimonialsSection />
        <EnrollmentForm />
        <FaqSection />
        <CtaBannerSection />
      </main>
      <Footer categories={categories} />
    </>
  );
}
