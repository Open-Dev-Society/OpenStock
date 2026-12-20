import Community from "@/components/landing/Community";
import Features from "@/components/landing/Features";
import Freshness from "@/components/landing/Freshness";
import Hero from "@/components/landing/Hero";
import Market from "@/components/landing/Market";
import Questions from "@/components/landing/Questions";
import SelfHost from "@/components/landing/SelfHost";
import Start from "@/components/landing/Start";
import { TestimonialsSection } from "@/components/site-pages/love/TestimonialsSection";

export default function LandingPage() {
    return (
        <>
            <Hero />
            <Market />
            <Features />
            <TestimonialsSection index={3} total={8} />
            <Freshness />
            <SelfHost />
            <Community />
            <Questions />
            <Start />
        </>
    );
}
